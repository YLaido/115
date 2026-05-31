import Core from './lib/core'
import UI from './lib/ui'
import Downloader from './lib/downloader'
import Secret from './lib/secret'

class Home extends Downloader {
  constructor () {
    const search = {
      aid: 1,
      limit: 1000,
      show_dir: 1,
      cid: '',
      fc_mix: 1,
      natsort: 1,
      count_folders: 1,
      format: 'json',
      custom_order: 0,
      offset: 0
    }
    const listParameter = {
      search,
      url: `${location.protocol}//webapi.115.com/files?`,
      options: {
        credentials: 'include',
        method: 'GET'
      }
    }
    super(listParameter)
    this.mode = 'RPC'
    this.rpcURL = 'http://localhost:6800/jsonrpc'
    this.toolbarInjected = false
  }

  getToolbarAnchorButton () {
    return document.querySelector('button[title="更多操作"]') ||
      document.querySelector('button[title*="更多"]') ||
      document.querySelector('[aria-label="更多操作"]') ||
      document.querySelector('[aria-label*="更多"]')
  }

  getTopSearchRow () {
    const searchInput = document.querySelector('input[placeholder*="搜索"]')
    if (!searchInput) return null
    return searchInput.closest('.flex.items-center')
  }

  initialize () {
    UI.init()
    this.waitForFileList(() => {
      this.injectToolbar()
      this.addMenuButtonEventListener()
      Core.showToast('初始化成功!', 'inf')
    })
    return this
  }

  waitForFileList (callback) {
    const check = () => {
      const fileList = document.querySelector('.file-list-item')
      const topRow = this.getTopSearchRow()
      const moreBtn = this.getToolbarAnchorButton()
      if (fileList && (topRow || moreBtn) && !this.toolbarInjected) {
        console.info('[115-assist] toolbar anchor ready')
        callback()
        return true
      }
      return false
    }
    if (!check()) {
      const observer = new MutationObserver(() => {
        if (check()) {
          observer.disconnect()
        }
      })
      observer.observe(document.body, { childList: true, subtree: true })
    }
  }

  injectToolbar () {
    if (document.querySelector('#aria2ExportBtn')) {
      this.toolbarInjected = true
      console.info('[115-assist] toolbar already exists, skip inject')
      return
    }
    this.toolbarInjected = true
    const wrapper = document.createElement('div')
    wrapper.className = 'relative flex items-center'
    wrapper.style.marginRight = '8px'
    wrapper.innerHTML = `<button id="aria2ExportBtn" class="flex items-center gap-1 pl-2 pr-3 h-8 border border-[#2777F8] bg-[#2777F8] text-white hover:bg-[#1f67d6] hover:border-[#1f67d6] rounded-[4px] transition-colors" title="导出到Aria2"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span style="font-size:14px">导出</span><span style="font-size:10px;margin-left:2px">▼</span></button><div id="aria2Menu" style="display:none;position:absolute;top:100%;right:0;margin-top:4px;background:white;border:1px solid #e0e0e0;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.12);z-index:1000;min-width:160px;padding:4px 0"></div>`

    const topRow = this.getTopSearchRow()
    if (topRow) {
      wrapper.style.marginLeft = '12px'
      wrapper.style.marginRight = '0'
      topRow.appendChild(wrapper)
    } else {
      const moreBtn = this.getToolbarAnchorButton()
      if (!moreBtn) return
      const container = (moreBtn.parentElement && moreBtn.parentElement.closest('.flex.items-center')) || moreBtn.parentElement
      if (!container) {
        console.warn('[115-assist] toolbar container not found')
        return
      }
      const anchorNode = moreBtn.parentElement === container ? moreBtn : null
      if (anchorNode && anchorNode.parentElement === container) {
        container.insertBefore(wrapper, anchorNode)
      } else {
        container.appendChild(wrapper)
      }
    }
    const exportBtn = wrapper.querySelector('#aria2ExportBtn')
    const menu = wrapper.querySelector('#aria2Menu')
    let hideTimer = null
    const openMenu = () => {
      if (hideTimer) clearTimeout(hideTimer)
      menu.style.display = 'block'
    }
    const closeMenu = () => {
      hideTimer = setTimeout(() => {
        menu.style.display = 'none'
      }, 120)
    }

    wrapper.addEventListener('mouseenter', openMenu)
    wrapper.addEventListener('mouseleave', closeMenu)
    menu.addEventListener('mouseenter', openMenu)
    menu.addEventListener('mouseleave', closeMenu)
    exportBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      menu.style.display = menu.style.display === 'none' ? 'block' : 'none'
    })
    document.addEventListener('click', () => {
      menu.style.display = 'none'
    })
    UI.updateMenu(Core.getConfigData())
    console.info('[115-assist] toolbar injected')
  }

  startListen () {
    const exportFiles = (files) => {
      files.forEach((item) => {
        if (item.isdir) {
          this.addFolder(item)
        } else {
          this.addFile(item)
        }
      })
      this.start(Core.getConfigData('interval'), (fileDownloadInfo) => {
        if (this.mode === 'RPC') {
          Core.aria2RPCMode(this.rpcURL, fileDownloadInfo)
        }
        if (this.mode === 'TXT') {
          Core.aria2TXTMode(fileDownloadInfo)
          const textMenu = document.querySelector('#textMenu')
          if (textMenu) textMenu.style.display = 'block'
        }
        if (this.mode === 'OPEN') {
          for (const f of fileDownloadInfo) {
            window.open('https://115.com/?ct=play&ac=location&pickcode=' + f.pickcode)
          }
        }
      })
    }

    window.addEventListener('message', (event) => {
      const type = event.data.type
      if (!type) return
      if (type === 'selected' || type === 'hovered') {
        this.reset()
        const selectedFile = event.data.data
        if (selectedFile.length === 0) {
          Core.showToast('请选择一下你要保存的文件哦', 'war')
          return
        }
        exportFiles(selectedFile)
      }
    })
  }

  addMenuButtonEventListener () {
    document.addEventListener('click', (event) => {
      const target = event.target
      if (target.closest('#aria2Text')) {
        this.getSelected()
        this.mode = 'TXT'
      }
      if (target.closest('#batchOpen')) {
        this.getSelected()
        this.mode = 'OPEN'
      }
      const rpcBtn = target.closest('[data-url]')
      if (rpcBtn && rpcBtn.dataset.url) {
        this.rpcURL = rpcBtn.dataset.url
        this.getSelected()
        this.mode = 'RPC'
      }
      if (target.closest('#settingButton')) {
        const settingMenu = document.querySelector('#settingMenu')
        if (settingMenu) settingMenu.style.display = 'block'
      }
    }, true)

    document.addEventListener('contextmenu', (event) => {
      const fileItem = event.target.closest('.file-list-item')
      if (fileItem) {
        this.getHovered()
      }
    })
  }

  getSelected () {
    window.postMessage({ type: 'getSelected' }, location.origin)
  }

  getHovered () {
    window.postMessage({ type: 'getHovered' }, location.origin)
  }

  getFile (pickcode) {
    const vip = Core.getConfigData('vip')
    if (vip) {
      return this.getFileFromProAPI(pickcode)
    } else {
      return this.getFileFromWebAPI(pickcode)
    }
  }

  getFileFromWebAPI (pickcode) {
    const options = {
      credentials: 'include',
      method: 'GET'
    }
    return new Promise((resolve) => {
      Core.sendToBackground('fetch', {
        url: `${location.protocol}//webapi.115.com/files/download?dl=1&pickcode=${pickcode}`,
        options
      }, (data) => {
        if (data.file_url_302) {
          Core.sendToBackground('fetch', {
            url: data.file_url_302,
            options
          }, (finalData) => {
            if (finalData.file_url) {
              const cdnHost = new URL(finalData.file_url).host
              Core.requestCookies([{ url: `https://${cdnHost}/` }]).then((cookies) => {
                resolve({
                  file_url: finalData.file_url,
                  file_name: finalData.file_name || data.file_name,
                  file_size: finalData.file_size || data.file_size,
                  cookies
                })
              })
            } else {
              Core.showToast('无法获取下载地址!', 'err')
              resolve(pickcode)
            }
          })
        } else if (data.state === false) {
          Core.showToast(data.msg || '获取下载地址失败!', 'err')
          resolve(pickcode)
        } else {
          Core.showToast('无法获取下载地址!', 'err')
          resolve(pickcode)
        }
      })
    })
  }

  getFileFromProAPI (pickcode) {
    const now = Date.now()
    const timestamp = Math.floor(now / 1000)
    const { data, key } = Secret.encode(JSON.stringify({
      pickcode
    }), timestamp)
    const options = {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      credentials: 'include',
      method: 'POST',
      body: `data=${encodeURIComponent(data)}`
    }
    return new Promise((resolve) => {
      Core.sendToBackground('fetch', {
        url: `https://proapi.115.com/app/chrome/downurl?t=${timestamp}`,
        options
      }, (json) => {
        if (json.state) {
          const result = JSON.parse(Secret.decode(json.data, key))
          const dlData = Object.values(result).pop()
          dlData.pickcode = dlData.pick_code
          dlData.file_url = dlData.url.url
          if (dlData.file_url) {
            Core.requestCookies([{ url: 'https://proapi.115.com/', name: 'acw_tc' }]).then((cookies) => {
              dlData.cookies = cookies
              resolve(dlData)
            })
          } else {
            Core.showToast('无法获取下载地址!', 'err')
            resolve(pickcode)
          }
        } else {
          resolve(pickcode)
        }
      })
    })
  }

  async getFiles (files) {
    for (const pickcode in files) {
      await this.sleep(Core.getConfigData('interval'))
      const file = await this.getFile(pickcode)
      if (this.isObject(file)) {
        this.fileDownloadInfo.push({
          name: files[file.pickcode].path + (file.file_name || ''),
          link: file.file_url,
          size: file.file_size,
          sha1: files[file.pickcode].sha1,
          cookies: file.cookies,
          pickcode: file.pickcode || pickcode
        })
      } else {
        console.log('Failed:', files[file])
      }
    }
  }

  sleep (ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  isObject (obj) {
    return obj !== null && typeof obj === 'object'
  }
}

const home = new Home()
home.initialize().startListen()

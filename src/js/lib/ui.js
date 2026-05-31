import Core from './core'
import Store from './store'

class UI {
  constructor () {
    this.version = '0.6.0'
    this.updateDate = '2026/05/24'
    Store.on('updateView', (configData) => {
      this.updateSetting(configData)
      this.updateMenu(configData)
    })
  }

  init () {
    this.addSettingUI()
    this.addTextExport()
    Store.trigger('initConfigData')
  }

  resetMenu () {
    const menu = document.querySelector('#aria2Menu')
    if (!menu) return
    menu.querySelectorAll('.rpc-item').forEach((item) => item.remove())
    menu.querySelectorAll('.menu-separator').forEach((item) => item.remove())
  }

  updateMenu (configData) {
    this.resetMenu()
    const menu = document.querySelector('#aria2Menu')
    if (!menu) return

    const { rpcList } = configData || {}
    const list = rpcList || []

    let html = ''
    list.forEach((rpc) => {
      html += `<div class="rpc-item" data-url="${rpc.url}" style="padding:8px 16px;cursor:pointer;font-size:13px;color:#333;display:flex;align-items:center;gap:8px" onmouseover="this.style.background='#f0f4ff'" onmouseout="this.style.background=''">`
      html += `<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#2777F8"></span>`
      html += `${rpc.name}</div>`
    })

    if (list.length > 0) {
      html += `<div class="menu-separator" style="height:1px;background:#e8e9ea;margin:4px 12px"></div>`
    }
    html += `<div id="batchOpen" style="padding:8px 16px;cursor:pointer;font-size:13px;color:#333" onmouseover="this.style.background='#f0f4ff'" onmouseout="this.style.background=''">批量打开</div>`
    html += `<div id="aria2Text" style="padding:8px 16px;cursor:pointer;font-size:13px;color:#333" onmouseover="this.style.background='#f0f4ff'" onmouseout="this.style.background=''">文本导出</div>`
    html += `<div class="menu-separator" style="height:1px;background:#e8e9ea;margin:4px 12px"></div>`
    html += `<div id="settingButton" style="padding:8px 16px;cursor:pointer;font-size:13px;color:#333" onmouseover="this.style.background='#f0f4ff'" onmouseout="this.style.background=''">设置</div>`

    menu.innerHTML = html
    this.mostRecentConfigData = configData
  }

  addTextExport () {
    if (document.querySelector('#textMenu')) return
    const text = `
      <div id="textMenu" style="display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.2);z-index:10000;width:500px;max-height:80vh;overflow:auto">
        <div style="padding:20px 24px;border-bottom:1px solid #e8e9ea;display:flex;justify-content:space-between;align-items:center">
          <div style="font-size:16px;font-weight:600">文本导出</div>
          <div class="modal-close" style="cursor:pointer;font-size:20px;color:#999;line-height:1">&times;</div>
        </div>
        <div style="padding:20px 24px">
          <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
            <a id="aria2Txt" download="aria2c.down" style="padding:8px 16px;background:#2777F8;color:white;border-radius:6px;text-decoration:none;font-size:13px">保存为Aria2文件</a>
            <a id="idmTxt" download="idm.ef2" style="padding:8px 16px;background:#2777F8;color:white;border-radius:6px;text-decoration:none;font-size:13px">保存为IDM文件</a>
            <a id="downloadLinkTxt" download="link.txt" style="padding:8px 16px;background:#2777F8;color:white;border-radius:6px;text-decoration:none;font-size:13px">保存下载链接</a>
            <a id="copyDownloadLinkTxt" href="javascript:void(0)" style="padding:8px 16px;background:#2777F8;color:white;border-radius:6px;text-decoration:none;font-size:13px">复制下载链接</a>
          </div>
          <textarea id="aria2CmdTxt" readonly style="width:100%;height:200px;border:1px solid #e0e0e0;border-radius:6px;padding:12px;font-size:12px;font-family:monospace;resize:none;box-sizing:border-box"></textarea>
        </div>
      </div>`
    document.body.insertAdjacentHTML('beforeend', text)

    const textMenu = document.querySelector('#textMenu')
    textMenu.querySelector('.modal-close').addEventListener('click', () => {
      textMenu.style.display = 'none'
    })
    textMenu.addEventListener('click', (e) => {
      if (e.target === textMenu) textMenu.style.display = 'none'
    })

    document.querySelector('#copyDownloadLinkTxt').addEventListener('click', function () {
      const link = this.dataset.link
      if (link) Core.copyText(link)
    })
  }

  addSettingUI () {
    if (document.querySelector('#settingMenu')) return
    const setting = `
      <div id="settingMenu" style="display:none;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.2);z-index:10001;width:560px;max-height:85vh;overflow:auto">
        <div style="padding:20px 24px;border-bottom:1px solid #e8e9ea;display:flex;justify-content:space-between;align-items:center">
          <div style="font-size:16px;font-weight:600">设置</div>
          <div class="modal-close" style="cursor:pointer;font-size:20px;color:#999;line-height:1">&times;</div>
        </div>
        <div style="padding:20px 24px">
          <div style="margin-bottom:16px">
            <label style="display:block;font-size:13px;color:#666;margin-bottom:6px">Aria2 RPC 地址</label>
            <div class="rpc-list">
              <div class="setting-menu-row rpc-s" style="display:flex;gap:8px;margin-bottom:8px">
                <input class="name-s" spellcheck="false" placeholder="名称" style="flex:1;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px">
                <input class="url-s" spellcheck="false" placeholder="示例: http://token:RPC密钥@127.0.0.1:6800/jsonrpc" style="flex:3;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px">
              </div>
            </div>
            <button id="addRPC" style="padding:6px 12px;background:#f0f4ff;color:#2777F8;border:1px solid #2777F8;border-radius:6px;cursor:pointer;font-size:12px">+ 添加RPC</button>
          </div>
          <div style="margin-bottom:12px;display:flex;align-items:center;gap:8px">
            <input type="checkbox" class="configSync-s" id="configSync" style="width:16px;height:16px">
            <label for="configSync" style="font-size:13px;color:#333">同步配置到云端</label>
          </div>
          <div style="margin-bottom:12px;display:flex;align-items:center;gap:8px">
            <input type="checkbox" class="sha1Check-s" id="sha1Check" style="width:16px;height:16px">
            <label for="sha1Check" style="font-size:13px;color:#333">SHA1校验</label>
          </div>
          <div style="margin-bottom:12px;display:flex;align-items:center;gap:8px">
            <input type="checkbox" class="vip-s" id="vip" style="width:16px;height:16px">
            <label for="vip" style="font-size:13px;color:#333">VIP会员 (使用proapi)</label>
          </div>
          <div style="margin-bottom:12px;display:flex;align-items:center;gap:8px">
            <input type="checkbox" class="small-s" id="small" style="width:16px;height:16px">
            <label for="small" style="font-size:13px;color:#333">小文件优先</label>
          </div>
          <div style="margin-bottom:12px">
            <label style="display:block;font-size:13px;color:#666;margin-bottom:4px">请求间隔 (ms)</label>
            <input class="interval-s" type="number" value="300" style="width:100%;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px;box-sizing:border-box">
          </div>
          <div style="margin-bottom:12px">
            <label style="display:block;font-size:13px;color:#666;margin-bottom:4px">下载路径</label>
            <input class="downloadPath-s" placeholder="如: /downloads/115" style="width:100%;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px;box-sizing:border-box">
          </div>
          <div style="margin-bottom:12px">
            <label style="display:block;font-size:13px;color:#666;margin-bottom:4px">User-Agent</label>
            <input class="userAgent-s" placeholder="自定义UA" style="width:100%;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px;box-sizing:border-box">
            <div style="margin-top:4px;display:flex;align-items:center;gap:6px">
              <input type="checkbox" class="browser-userAgent-s" id="browserUA" style="width:14px;height:14px">
              <label for="browserUA" style="font-size:12px;color:#999">使用浏览器UA</label>
            </div>
          </div>
          <div style="margin-bottom:12px">
            <label style="display:block;font-size:13px;color:#666;margin-bottom:4px">Referer</label>
            <input class="referer-s" placeholder="自定义Referer" style="width:100%;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px;box-sizing:border-box">
          </div>
          <div style="margin-bottom:16px">
            <label style="display:block;font-size:13px;color:#666;margin-bottom:4px">自定义Headers (每行一个)</label>
            <textarea class="headers-s" placeholder="Header: Value" style="width:100%;height:80px;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:12px;resize:none;box-sizing:border-box"></textarea>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button id="apply" style="padding:8px 20px;background:#2777F8;color:white;border:none;border-radius:6px;cursor:pointer;font-size:13px">保存</button>
            <button id="reset" style="padding:8px 20px;background:#f0f0f0;color:#333;border:1px solid #d1d4d6;border-radius:6px;cursor:pointer;font-size:13px">重置</button>
            <button id="testAria2" style="padding:8px 16px;background:white;color:#2777F8;border:1px solid #2777F8;border-radius:6px;cursor:pointer;font-size:12px">测试连接，成功显示版本号</button>
            <span id="message" style="font-size:12px;color:#999;margin-left:auto"></span>
          </div>
        </div>
      </div>`
    document.body.insertAdjacentHTML('beforeend', setting)

    const settingMenu = document.querySelector('#settingMenu')
    settingMenu.querySelector('.modal-close').addEventListener('click', () => {
      settingMenu.style.display = 'none'
    })
    settingMenu.addEventListener('click', (e) => {
      if (e.target === settingMenu) settingMenu.style.display = 'none'
    })

    document.querySelector('#addRPC').addEventListener('click', () => {
      const rpcList = document.querySelector('.rpc-list')
      const row = document.createElement('div')
      row.className = 'setting-menu-row rpc-s'
      row.style.cssText = 'display:flex;gap:8px;margin-bottom:8px'
      row.innerHTML = '<input class="name-s" spellcheck="false" placeholder="名称" style="flex:1;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px"><input class="url-s" spellcheck="false" placeholder="示例: http://token:RPC密钥@127.0.0.1:6800/jsonrpc" style="flex:3;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px">'
      rpcList.appendChild(row)
    })

    document.querySelector('#apply').addEventListener('click', () => {
      this.saveSetting()
      document.querySelector('#message').innerText = '设置已保存'
    })

    document.querySelector('#reset').addEventListener('click', () => {
      Store.trigger('clearConfigData')
      document.querySelector('#message').innerText = '设置已重置'
    })

    document.querySelector('#testAria2').addEventListener('click', function () {
      const firstRpc = document.querySelector('.url-s')
      if (firstRpc && firstRpc.value) {
        Core.getVersion(firstRpc.value, this)
      }
    })

    const userAgentField = document.querySelector('.userAgent-s')
    const browserUACheckbox = document.querySelector('.browser-userAgent-s')
    browserUACheckbox.addEventListener('change', () => {
      userAgentField.disabled = browserUACheckbox.checked
    })
  }

  resetSetting () {
    const message = document.querySelector('#message')
    if (message) message.innerText = ''
    const testAria2 = document.querySelector('#testAria2')
    if (testAria2) testAria2.innerText = '测试连接，成功显示版本号'
  }

  updateSetting (configData) {
    const { rpcList, configSync, sha1Check, vip, small, interval, downloadPath, userAgent, browserUserAgent, referer, headers } = configData || {}
    document.querySelectorAll('.rpc-s').forEach((rpc) => rpc.remove())
    const rpcListContainer = document.querySelector('.rpc-list')
    if (!rpcListContainer) return

    const list = rpcList || [{ name: '', url: '' }]
    list.forEach((rpc) => {
      const row = document.createElement('div')
      row.className = 'setting-menu-row rpc-s'
      row.style.cssText = 'display:flex;gap:8px;margin-bottom:8px'
      row.innerHTML = `<input class="name-s" value="${rpc.name || ''}" spellcheck="false" placeholder="名称" style="flex:1;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px"><input class="url-s" value="${rpc.url || ''}" spellcheck="false" placeholder="示例: http://token:RPC密钥@127.0.0.1:6800/jsonrpc" style="flex:3;padding:8px 12px;border:1px solid #d1d4d6;border-radius:6px;font-size:13px">`
      rpcListContainer.appendChild(row)
    })

    const configSyncEl = document.querySelector('.configSync-s')
    if (configSyncEl) configSyncEl.checked = configSync
    const sha1CheckEl = document.querySelector('.sha1Check-s')
    if (sha1CheckEl) sha1CheckEl.checked = sha1Check
    const vipEl = document.querySelector('.vip-s')
    if (vipEl) vipEl.checked = vip
    const smallEl = document.querySelector('.small-s')
    if (smallEl) smallEl.checked = small
    const intervalEl = document.querySelector('.interval-s')
    if (intervalEl) intervalEl.value = interval || 300
    const dpEl = document.querySelector('.downloadPath-s')
    if (dpEl) dpEl.value = downloadPath || ''
    const uaEl = document.querySelector('.userAgent-s')
    if (uaEl) { uaEl.value = userAgent || ''; uaEl.disabled = browserUserAgent }
    const buaEl = document.querySelector('.browser-userAgent-s')
    if (buaEl) buaEl.checked = browserUserAgent
    const refEl = document.querySelector('.referer-s')
    if (refEl) refEl.value = referer || ''
    const hdrsEl = document.querySelector('.headers-s')
    if (hdrsEl) hdrsEl.value = headers || ''

    this.mostRecentConfigData = configData
  }

  saveSetting () {
    const rpcDOMList = document.querySelectorAll('.rpc-s')
    const rpcList = Array.from(rpcDOMList).map((rpc) => {
      const name = rpc.querySelector('.name-s').value
      const url = rpc.querySelector('.url-s').value
      if (name && url) return { name, url }
      return null
    }).filter(el => el)

    const configData = {
      rpcList,
      configSync: document.querySelector('.configSync-s')?.checked || false,
      sha1Check: document.querySelector('.sha1Check-s')?.checked || false,
      vip: document.querySelector('.vip-s')?.checked || false,
      small: document.querySelector('.small-s')?.checked || false,
      interval: document.querySelector('.interval-s')?.value || 300,
      downloadPath: document.querySelector('.downloadPath-s')?.value || '',
      userAgent: document.querySelector('.userAgent-s')?.value || '',
      browserUserAgent: document.querySelector('.browser-userAgent-s')?.checked || false,
      referer: document.querySelector('.referer-s')?.value || '',
      headers: document.querySelector('.headers-s')?.value || ''
    }
    Store.trigger('setConfigData', configData)
  }
}

export default new UI()
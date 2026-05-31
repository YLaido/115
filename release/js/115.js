class Disk {
  constructor () {
    this.fileCache = []
    this.pageData = null
    this.setupInterceptor()
  }

  toIndex (item) {
    const raw = item && item.getAttribute ? item.getAttribute('data-index') : ''
    const index = Number(raw)
    return Number.isInteger(index) && index >= 0 ? index : -1
  }

  getCachedFileByItem (item) {
    const index = this.toIndex(item)
    if (index < 0) return null
    const row = this.fileCache[index]
    if (!row) {
      console.warn('[115-assist] missing fileCache row for index:', index, 'cacheSize:', this.fileCache.length)
      return null
    }
    return row
  }

  setupInterceptor () {
    const originalFetch = window.fetch.bind(window)
    const self = this
    window.fetch = function (url, options) {
      const urlStr = typeof url === 'string' ? url : (url.url || url.toString())
      return originalFetch(url, options).then((response) => {
        if (urlStr.includes('webapi.115.com/files') && urlStr.includes('format=json')) {
          try {
            const cloned = response.clone()
            cloned.json().then((data) => {
              if (data.state && data.data) {
                self.pageData = data
                self.fileCache = data.data
                console.info('[115-assist] file cache updated via fetch:', self.fileCache.length)
              }
            }).catch(() => {})
          } catch (e) {}
        }
        return response
      })
    }

    const origOpen = XMLHttpRequest.prototype.open
    const origSend = XMLHttpRequest.prototype.send
    XMLHttpRequest.prototype.open = function (method, url) {
      this._url = url
      return origOpen.apply(this, arguments)
    }
    XMLHttpRequest.prototype.send = function () {
      const xhr = this
      const url = xhr._url
      if (url && url.includes('webapi.115.com/files') && url.includes('format=json')) {
        xhr.addEventListener('load', () => {
          try {
            const data = JSON.parse(xhr.responseText)
            if (data.state && data.data) {
              self.pageData = data
              self.fileCache = data.data
              console.info('[115-assist] file cache updated via xhr:', self.fileCache.length)
            }
          } catch (e) {}
        })
      }
      return origSend.apply(this, arguments)
    }
  }

  getSelected () {
    const selected = []
    const selectAllCheckbox = document.querySelector('.sel-label.mr-0 input[type="checkbox"]')
    const isSelectAll = selectAllCheckbox && selectAllCheckbox.checked

    if (isSelectAll) {
      this.fileCache.forEach((item) => {
        selected.push(this.extractFileInfo(item))
      })
    } else {
      document.querySelectorAll('.file-list-item[data-index]').forEach((item) => {
        const checkbox = item.querySelector('input[type="checkbox"]')
        if (checkbox && checkbox.checked) {
          const row = this.getCachedFileByItem(item)
          if (row) selected.push(this.extractFileInfo(row))
        }
      })
    }
    return selected
  }

  getHovered () {
    const hovered = []
    document.querySelectorAll('.file-list-item.bg-blue-100').forEach((item) => {
      const row = this.getCachedFileByItem(item)
      if (row) hovered.push(this.extractFileInfo(row))
    })
    return hovered
  }

  extractFileInfo (fileData) {
    if (fileData.fid) {
      return {
        isdir: false,
        sha1: fileData.sha || '',
        pick_code: fileData.pc,
        file_name: fileData.n,
        file_size: fileData.s,
        path: ''
      }
    } else {
      return {
        isdir: true,
        cate_id: fileData.cid,
        path: ''
      }
    }
  }

  showToast ({ message, type }) {
    window.postMessage({ type: 'show-toast-fallback', data: { message, type } }, location.origin)
  }

  startListen () {
    window.addEventListener('message', (event) => {
      if (!event.data || !event.data.type) return
      if (event.data.type === 'getSelected') {
        window.postMessage({ type: 'selected', data: this.getSelected() }, location.origin)
      }
      if (event.data.type === 'getHovered') {
        window.postMessage({ type: 'hovered', data: this.getHovered() }, location.origin)
      }
      if (event.data.type === 'showToast') {
        this.showToast(event.data.data)
      }
    })
  }
}

const disk = new Disk()
disk.startListen()

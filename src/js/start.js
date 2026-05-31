function inject () {
  if (window.__115_ASSIST_INJECTED__) return
  window.__115_ASSIST_INJECTED__ = true

  const manifest = chrome.runtime.getManifest()
  const scriptBase = Array.isArray(manifest?.content_scripts) &&
    manifest.content_scripts.some((item) => Array.isArray(item.js) && item.js.includes('src/js/start.js'))
    ? 'src/js'
    : 'js'

  if (document.querySelector('script[data-115-assist="page-hook"]')) return
  const script = document.createElement('script')
  script.setAttribute('data-115-assist', 'page-hook')
  script.src = chrome.runtime.getURL(`${scriptBase}/115.js`)
  document.body.appendChild(script)
  console.info('[115-assist] injected page hook:', script.src)
  chrome.runtime.sendMessage({
    method: 'addScript',
    data: `${scriptBase}/home.js`
  })
  console.info('[115-assist] requested isolated script:', `${scriptBase}/home.js`)
}

if (document.body) {
  inject()
} else {
  document.addEventListener('DOMContentLoaded', inject)
}


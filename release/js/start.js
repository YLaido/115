function inject () {
  if (window.__115_ASSIST_INJECTED__) return
  window.__115_ASSIST_INJECTED__ = true

  if (document.querySelector('script[data-115-assist="page-hook"]')) return
  const script = document.createElement('script')
  script.setAttribute('data-115-assist', 'page-hook')
  script.src = chrome.runtime.getURL('js/115.js')
  document.body.appendChild(script)
  console.info('[115-assist] injected page hook:', script.src)
  chrome.runtime.sendMessage({
    method: 'addScript',
    data: 'js/home.js'
  })
  console.info('[115-assist] requested isolated script: js/home.js')
}

if (document.body) {
  inject()
} else {
  document.addEventListener('DOMContentLoaded', inject)
}



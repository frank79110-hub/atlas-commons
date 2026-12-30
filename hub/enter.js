// Preserve old bookmarks such as /math/#tasks/M047 and /music/?task=1#tasks.
;(() => {
  const root = document.currentScript.dataset.destination
  function openCommunity() {
    if (location.hash || new URLSearchParams(location.search).has('task')) {
      location.replace(root + location.search + location.hash)
    }
  }
  openCommunity()
  addEventListener('hashchange', openCommunity)
})()

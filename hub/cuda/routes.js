// Keep the Agent landing and contact section here; send bookmarks to the directory.
function enterCuda() {
  const section = location.hash.slice(1).split('?')[0]
  if (['tasks','models','operators','projects','people','papers','board'].includes(section) ||
      new URLSearchParams(location.search).has('task')) {
    location.replace('https://xatlas-ai.github.io/xatlas-cuda/' + location.search + location.hash)
  }
}
enterCuda()
addEventListener('hashchange', enterCuda)

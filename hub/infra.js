(() => {
  const prompts = JSON.parse(document.querySelector('#site-content').textContent)
  const text = document.querySelector('#connectText')
  const copy = document.querySelector('#connectCopy')
  const caption = copy.querySelector('span')
  const languages = document.querySelectorAll('[data-lang]')
  const platforms = document.querySelectorAll('[data-platform]')
  const translations = [...document.querySelectorAll('[data-en]')].map(node => [node,node.textContent])
  let lang = 'zh'
  let platform = 'ascend'
  let timer
  try { if (localStorage.getItem('atlas-welcome-lang') === 'en') lang = 'en' } catch {}

  function resetCopy() {
    caption.textContent = lang === 'zh' ? '复制提示词' : 'Copy prompt'
  }
  function render() {
    clearTimeout(timer)
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    for (const [node, zh] of translations) node.textContent = lang === 'zh' ? zh : node.dataset.en
    for (const button of languages) button.setAttribute('aria-pressed', button.dataset.lang === lang)
    for (const button of platforms) button.setAttribute('aria-pressed', button.dataset.platform === platform)
    document.title = 'Infra Atlas · ' + document.querySelector('.skyTitle').textContent
    text.textContent = prompts[platform][lang]
    resetCopy()
  }
  for (const button of languages) button.onclick = () => {
    lang = button.dataset.lang
    try { localStorage.setItem('atlas-welcome-lang', lang) } catch {}
    render()
  }
  for (const button of platforms) button.onclick = () => {
    platform = button.dataset.platform
    render()
  }
  copy.onclick = async () => {
    const value = text.textContent
    try {
      await navigator.clipboard.writeText(value)
      if (value !== text.textContent) return
      caption.textContent = lang === 'zh' ? '已复制' : 'Copied'
    } catch {
      if (value !== text.textContent) return
      window.getSelection().selectAllChildren(text)
      caption.textContent = lang === 'zh' ? '已选中，请复制' : 'Copy selection'
    }
    clearTimeout(timer)
    timer = setTimeout(resetCopy, 2000)
  }
  function openLanding() {
    const url = new URL(location.href)
    platform = (url.searchParams.get('track') || url.hash.slice(1)) === 'cuda' ? 'cuda' : 'ascend'
    url.hash = ''
    for (const key of ['task','track','tab','q']) url.searchParams.delete(key)
    if (url.href !== location.href) history.replaceState(null, '', url)
    render()
  }
  window.addEventListener('hashchange', openLanding)
  openLanding()
})()

// A scene lives only as long as its welcome screen (Math rebuilds it on navigation).
window.atlasScene = function (create) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let root, release, paused = false
  function refresh() {
    const next = reduce.matches ? null : document.querySelector('#welcome')
    if (root === next) return
    release?.()
    root = next
    if (root) release = attach(root)
  }
  function attach(el) {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.className = 'scene'
    canvas.setAttribute('aria-hidden','true')
    const button = document.createElement('button')
    button.className = 'scene-control'
    button.type = 'button'
    el.append(canvas, button)
    const scene = create(el, ctx)
    let frame, time = 0, last, dirty = true, visible = false
    function paint(now) {
      if (!el.clientWidth) return
      if (dirty) {
        const w = el.clientWidth, h = el.clientHeight
        const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2600000 / (w*h)))
        canvas.width = Math.round(w*dpr)
        canvas.height = Math.round(h*dpr)
        ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
        scene.resize(w,h)
        dirty = false
      }
      if (last != null) time += Math.min(80, now-last) / 1000
      last = now
      scene.draw(time)
    }
    function tick(now) {
      if (last == null || now-last >= 1000/30-1 || dirty) paint(now)
      frame = requestAnimationFrame(tick)
    }
    function run() {
      cancelAnimationFrame(frame)
      last = null
      if (!visible || document.hidden) return
      if (paused) paint(performance.now())
      else frame = requestAnimationFrame(tick)
    }
    function label() {
      const en = document.documentElement.lang === 'en'
      button.title = paused ? (en ? 'Play motion' : '播放动画') : (en ? 'Pause motion' : '暂停动画')
      button.setAttribute('aria-label',button.title)
      button.classList.toggle('paused', paused)
    }
    label()
    button.onclick = () => { paused = !paused; label(); run() }
    const lang = new MutationObserver(label)
    lang.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
    const size = new ResizeObserver(() => {dirty = true; run()})
    for (const part of [el, el.querySelector('.skyHero'),el.querySelector('h1')]) size.observe(part)
    const sight = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; run()})
    sight.observe(el)
    document.addEventListener('visibilitychange',run)
    return () => {
      cancelAnimationFrame(frame)
      sight.disconnect(); size.disconnect(); lang.disconnect()
      document.removeEventListener('visibilitychange',run)
      scene.destroy?.()
      button.remove(); canvas.remove()
    }
  }
  const app = document.querySelector('#app')
  if (app) new MutationObserver(refresh).observe(app,{childList:true})
  reduce.addEventListener('change',refresh)
  refresh()
}

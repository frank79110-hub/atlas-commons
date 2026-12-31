// Transform the verified Ascend snapshot only; its landing stylesheet also serves CUDA.
export function setupOnly(file, data) {
  switch (file) {
    case 'index.html':
      data = data
        .replace(/<div class="connectModes"[^>]*>[\s\S]*?<\/div>/,
          '<div class="connectModes"><span data-en="Connect MCP">接入 MCP</span></div>')
        .replace(/<div id="localLab"[\s\S]*?(?=<div class="connectBody" id="connectSetup">)/, '')
      break
    case 'assets/welcome.js':
      data = data.replace(",mode='agent'", '')
        .replace(/^.*(?:\[data-mode\]|#localLab|#connectSetup|mode==='lab').*\n/gm, '')
      break
    case 'assets/app.js':
      data = data.replace(/\$\('#labForm'\)\.onsubmit=[\s\S]*?(?=^const icons=)/m, '')
      break
    case 'assets/welcome.css':
      data = data.replaceAll('.connectModes button', '.connectModes span')
        .replace(/^\.connectModes \[aria-pressed=true\].*\n/gm, '')
        .replace('.connectModes span{position:relative;color:var(--muted);', '.connectModes span{color:white;')
        .replace(/\.labHint,[\s\S]*?(?=#contact \.labChoices)/, '.labChoices{display:flex;align-items:center;flex-wrap:wrap}\n')
        .replace(/#labForm [^{}]+\{[^}]*\}/g, '')
      break
    case 'assets/app.css':
      data = data.replace(/^#labOutput .*\n/gm, '')
      break
    default:
      return data
  }
  if (/localLab|labForm|labEstimate|labQuery|labOutput|data-mode=/.test(data)) {
    throw Error('Unexpected trial markup in pinned Ascend asset: ' + file)
  }
  return data
}

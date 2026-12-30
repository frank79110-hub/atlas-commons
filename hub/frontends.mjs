import {createHash} from 'node:crypto'
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join, dirname} from 'node:path'

const commons = 'https://xatlas-ai.github.io/atlas-commons/'
const api = 'https://ascend-atlas.vogtsw-atlas.workers.dev/'
const sources = {
  math: 'https://raw.githubusercontent.com/vogtsw/math-atlas/83d72fbe268e2a53e26fd3963c8e58816455c90c/',
  ascend: api
}
const inventory = JSON.parse(readFileSync(new URL('frontends.json', import.meta.url)))

async function asset(site, file, local) {
  if (local) return readFileSync(join(local, file))
  const url = sources[site] + (site === 'ascend' && file === 'index.html' ? '' : file)
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, {signal: AbortSignal.timeout(20000)})
      if (!r.ok) throw Error(url + ' HTTP ' + r.status)
      return Buffer.from(await r.arrayBuffer())
    } catch (error) {
      if (attempt === 3) throw error
      await new Promise(resolve => setTimeout(resolve, 750 * attempt))
    }
  }
}

// Only published browser files enter Pages. Never copy directories, databases or credentials.
async function publish(output, site, path, local) {
  await Promise.all(Object.entries(inventory[site]).map(async ([file, digest]) => {
    const raw = await asset(site, file, local)
    const binary = /\.(webp|png|tgz)$/.test(file)
    let data = binary ? raw : raw.toString('utf8').replaceAll('\r\n', '\n')
    if (file.endsWith('.html')) data = data.replace('<script src="/assets/commons-route.js"></script>', '')
    if (createHash('sha256').update(data).digest('hex') !== digest) throw Error('Verify frontend change: ' + site + '/' + file)
    if (!binary && site === 'math') data = data.replaceAll('https://vogtsw.github.io/math-atlas/', commons + 'math/')
    if (!binary && site === 'ascend') {
      data = data.replaceAll(api + '#', commons + path + '#')
        .replaceAll(api + 'guide.html', commons + path + 'guide.html')
      if (file.endsWith('.html')) data = data.replaceAll('href="/api/', 'href="' + api + 'api/')
        .replaceAll('href="/', 'href="./').replaceAll('src="/', 'src="./')
      if (file === 'assets/app.js') data = data
        .replace("fetch('/api/'+path", "fetch('" + api + "api/'+path")
        .replace("location.href='/guide.html'", "location.href='./guide.html'")
        .replace("location.origin+'/#tasks", "location.origin+location.pathname+'#tasks")
      if (file === 'llms.txt') data = data.replaceAll('GET /api/', 'GET ' + api + 'api/')
    }
    if (file === 'index.html') data = data.replace('<head>', '<head>\n<link rel="canonical" href="' + commons + path + '">')
    const dest = join(output, path, file)
    mkdirSync(dirname(dest), {recursive:true})
    writeFileSync(dest, data)
  }))
}

export async function frontends(output) {
  await Promise.all([
    publish(output, 'math', 'math/', process.env.MATH_PUBLIC),
    publish(output, 'ascend', 'infra/ascend/', process.env.ASCEND_PUBLIC)
  ])
  const mathPath = join(output, 'math')
  for (const file of ['motion.js','motion.css','ocean.js']) {
    copyFileSync(new URL('../' + file, import.meta.url), join(mathPath, 'assets', file))
  }
  const page = join(mathPath, 'index.html')
  writeFileSync(page, readFileSync(page, 'utf8').replace('</head>', `<link rel="stylesheet" href="assets/motion.css">
<script defer src="assets/motion.js"></script>
<script defer src="assets/ocean.js"></script>
</head>`))
  return JSON.parse(readFileSync(join(output, 'math/tasks.json'))).map(task => ({
    community: 'math', id: task.id, title: task.title[0], field: task.group,
    problem: task.body[0], authors: task.researchers, source: task.source, status: task.status,
    posts: [], href: './math/#tasks/' + task.id
  }))
}
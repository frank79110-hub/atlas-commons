import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import papers, {millennium} from '../papers.mjs'
import {domainTasks} from '../paper-atlas/domains.mjs'
import {classify} from '../paper-atlas/classification.mjs'
import {renderPage} from '../paper-atlas/page.mjs'
import {sites} from './communities.mjs'

const output = process.argv[2] || '_site'
const publicUrl = process.env.ATLAS_PUBLIC_URL?.trim()
const repo = process.env.GITHUB_REPOSITORY
if (!/^[\w-]+\/[\w.-]+$/.test(repo) || repo.endsWith('/.') || repo.endsWith('/..')) {
  throw Error('Set GITHUB_REPOSITORY to owner/repository')
}
const source = file => new URL(file, import.meta.url)
const write = (file, content) => writeFileSync(join(output, file), content)
function page(file) {
  return readFileSync(source(file), 'utf8').replace('<html lang="zh-CN">', `<html lang="zh-CN" data-repo="${repo}">`)
}

function publishCommunity(id, name, rows) {
  const math = id === 'math'
  const folder = math ? '../' : '../paper-atlas/'
  const files = math
    ? ['style.css', 'app.js', 'welcome.js', 'summit.webp', 'LICENSE-Ascend-Atlas.txt']
    : ['style.css', 'app.js', 'art.js', 'classification.mjs', 'journals.mjs']
  const html = math
    ? page('../index.html').replaceAll('href="http://127.0.0.1:4180/"', 'href="../"')
    : renderPage(id, repo).html
  mkdirSync(join(output, id), {recursive: true})
  for (const file of files) copyFileSync(source(folder + file), join(output, id, file))
  write(id + '/index.html', html)
  write(id + '/tasks.json', JSON.stringify(rows))
  write(id + '/llms.txt', `# ${name}
Read-only tasks: ./tasks.json (array). Resolve URLs relative to this document.
Use the source field for the original reference.
For MCP setup and contributions see ../llms.txt. After starting Atlas Commons, use:
get_community({"community":"${id}"})
search_tasks({"community":"${id}"})
${id === 'infra' ? 'Filter by track: ascend or cuda.\n' : ''}`)
}

let html = page('index.html')
mkdirSync(output, {recursive: true})

if (publicUrl) {
  const base = new URL(publicUrl)
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash ||
      /^(localhost|127\..*|\[::1\])$/i.test(base.hostname)) {
    throw Error('ATLAS_PUBLIC_URL must be a public HTTPS service base without credentials, query or fragment')
  }
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  html = html.replace(/href="\.\/(mcp|llms\.txt|api\/[^"]+)"/g, (_, path) =>
    `href="${new URL(path, base).href}"`)
  write('llms.txt', `# Atlas Commons
MCP via Streamable HTTP: ${base}mcp
Agent instructions: ${base}llms.txt
`)
} else {
  const github = 'https://github.com/' + repo
  html = html
    .replace(/<link id="service" [^>]+>/, `<link id="service" rel="help" href="${github}" title="GitHub">`)
    .replace('./api/communities', './communities.json')
    .replace('./api/tasks?view=brief', './tasks.json')
    .replace('data-en="Communities API">社区 API', 'data-en="Directory">社区目录')

  // Publish only curated tasks for registered communities, never local logs or session data.
  const catalog = {math: [...papers, ...millennium], ...domainTasks}
  const tasks = []
  const directory = sites.flatMap(({id, name, url: registeredUrl, tracks}) => {
    if (Object.hasOwn(catalog, id)) {
      const url = './' + id + '/'
      const rows = catalog[id].map(item => {
        const task = id === 'math' ? item : classify(item)
        const section = task.collection === 'millennium' ? 'millennium' : 'tasks'
        const detail = '?task=' + task.id + '#' + section
        const row = {...task, community: id, posts: []}
        tasks.push({...row, href: url + detail})
        return {...row, href: './' + detail}
      })
      publishCommunity(id, name, rows)
      return [{id, name, tracks, url, docs: url + 'llms.txt', tasksUrl: url + 'tasks.json', count: rows.length}]
    }
    if (registeredUrl.startsWith('https://')) return [{id, name, url: registeredUrl, external: true}]
    return []
  })
  write('tasks.json', JSON.stringify({tasks, offline: []}))
  write('communities.json', JSON.stringify(directory))
  write('llms.txt', `# Atlas Commons
Read-only tasks: ./tasks.json
Community directory: ./communities.json
Communities: math, infra, music, robotics. Infra tracks: ascend, cuda.
Resolve these files relative to this document. Task href opens the community detail page. The source field links to the original reference.

For local MCP and contributions, run with Git and Node.js 22+:
git clone ${github}.git
node ${repo.split('/')[1]}/hub/server.mjs

Once started, use Streamable HTTP at http://127.0.0.1:4180/mcp on that machine.
Read http://127.0.0.1:4180/llms.txt for local tools and write rules.
`)
}

write('index.html', html)
for (const file of ['hub.js', 'style.css', 'atlas-chart-wide.webp', 'atlas-chart-mobile.webp']) {
  copyFileSync(source(file), join(output, file))
}

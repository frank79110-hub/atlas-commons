import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import mathTasks from '../papers.mjs'
import paperTasks from '../paper-atlas/papers.mjs'
import {classify} from '../paper-atlas/classification.mjs'

const output = process.argv[2] || '_site'
const publicUrl = process.env.ATLAS_PUBLIC_URL?.trim()
const repo = process.env.GITHUB_REPOSITORY
if (!/^[\w-]+\/[\w.-]+$/.test(repo) || repo.endsWith('/.') || repo.endsWith('/..')) {
  throw Error('Set GITHUB_REPOSITORY to owner/repository')
}
const source = file => new URL(file, import.meta.url)
const write = (file, content) => writeFileSync(join(output, file), content)
let html = readFileSync(source('index.html'), 'utf8').replace('<html lang="zh-CN">', `<html lang="zh-CN" data-repo="${repo}">`)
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
    .replace('data-en="Tasks API">任务 API', 'data-en="Tasks">任务快照')
    .replace('data-en="Communities API">社区 API', 'data-en="Directory">社区目录')

  // Only the committed paper catalog is public. Never copy local submissions or session data.
  const catalog = {math: mathTasks, paper: paperTasks.map(classify)}
  const tasks = Object.entries(catalog).flatMap(([community, rows]) =>
    rows.map(task => ({...task, community, href: task.source, posts: []})))
  const registry = JSON.parse(readFileSync(source('communities.json'), 'utf8'))
  const directory = registry.flatMap(({id, name, url}) => {
    if (Object.hasOwn(catalog, id)) {
      return [{id, name, url: './?community=' + id + '#tasks', count: catalog[id].length}]
    }
    if (url.startsWith('https://')) return [{id, name, url, external: true}]
    return []
  })
  write('tasks.json', JSON.stringify({tasks, offline: []}))
  write('communities.json', JSON.stringify(directory))
  write('llms.txt', `# Atlas Commons
Read-only paper task snapshot: ./tasks.json
Community directory: ./communities.json
Resolve these files relative to this document. Task links point to source papers.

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

import {readFileSync} from 'node:fs'
import {welcomeContent} from './welcome-content.mjs'
import {catalogs} from './catalog.mjs'
import {sites} from './hub/communities.mjs'

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
const files = ['style.css', 'app.js', 'welcome.js', 'art.js', 'drawers.mjs', 'summit.webp', 'LICENSE-Ascend-Atlas.txt']
const types = {css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', webp: 'image/webp', txt: 'text/plain'}

// Pages and the two local servers share the same asset list. Forms differ by provider.
export function communityAssets(community) {
  const assets = community === 'infra' ? [...files, 'ascend-atlas.mjs'] : files
  return new Map(assets.map(file => {
    const path = file === 'drawers.mjs' && community !== 'math' ? 'paper-atlas/' + file : file
    return [file, {source: new URL(path, import.meta.url), type: types[file.split('.').at(-1)]}]
  }))
}

function entryLinks(community, query) {
  const tracks = sites.find(site => site.id === community)?.tracks
  const ascend = tracks?.find(track => track.id === 'ascend')
  const cuda = tracks?.find(track => track.id === 'cuda')
  if (community !== 'infra' || !ascend || !cuda) return {
    entryLinks: '<a class="skyEnter" href="#tasks"><span data-en="Explore community">进入社区</span><svg><use href="#arrow"/></svg></a>',
    trackGuide: '', platformLinks: ''
  }
  const filter = (query ? query + '&amp;' : '?') + 'track='
  return {
    entryLinks: `<div class="platformPaths">
        <div>
          <a class="skyEnter" href="${ascend.url}" target="_blank" rel="noopener noreferrer">Ascend Atlas<svg><use href="#external"/></svg></a>
          <a href="${filter}ascend#tasks"><span data-en="Ascend tasks">昇腾任务</span><svg><use href="#arrow"/></svg></a>
        </div>
        <div>
          <a class="skyEnter" href="${filter}cuda#tasks">CUDA<svg><use href="#arrow"/></svg></a>
          <a href="${cuda.url}" target="_blank" rel="noopener noreferrer"><span data-en="CUDA docs">CUDA 文档</span><svg><use href="#external"/></svg></a>
        </div>
      </div>`,
    trackGuide: ascend.mcpGuide ? `<a href="${ascend.mcpGuide}" target="_blank" rel="noopener noreferrer">Ascend MCP<svg><use href="#external"/></svg></a>` : '',
    platformLinks: `<button id="ascendLatest" data-issues="${ascend.issues || ascend.url}">最新昇腾任务</button>
          <a href="${ascend.url}#tasks" target="_blank" rel="noopener noreferrer">Ascend Atlas ↗</a>
          <a href="${cuda.url}" target="_blank" rel="noopener noreferrer">CUDA 文档 ↗</a>`
  }
}

export function renderPage(community, repo = '', publishedTasks) {
  const {mark, ...catalog} = catalogs[community]
  const site = welcomeContent[community]
  const math = community === 'math'
  const query = !repo && !math ? '?community=' + community : ''
  const sections = math
    ? {posts: '社区讨论', pending: '待核实'}
    : {reports: '复现报告', audit: '质疑与回应', posts: '社区讨论'}
  const labels = {
    community, repo, query, mark,
    name: site.name, subject: site.subject, wordmark: site.name.toUpperCase(),
    title: site.title[0], titleEn: site.title[1], intro: site.intro[0], introEn: site.intro[1],
    special: catalog.special, specialLabel: catalog.specialLabel, specialEn: catalog.specialEn,
    libraryLabel: catalog.libraryLabel,
    tasksLabel: math ? '论文开放问题' : '任务广场',
    tasksEn: math ? 'Paper problems' : 'Tasks',
    publish: math ? '推荐问题' : '发起复现',
    guide: math ? '收录标准' : '核查指南',
    hidden: repo ? 'hidden' : '',
    ...entryLinks(community, query),
    communityTabs: repo ? '' : Object.entries(sections).map(([id, title]) => `<a href="#${id}">${title}</a>`).join(''),
    hub: repo ? '../' : 'http://127.0.0.1:4180/',
    assets: query ? './community/' : './',
    feed: repo ? 'tasks.json' : 'atlas.json' + query,
    feedTitle: repo ? 'Tasks' : 'Atlas',
    download: repo ? 'tasks.json' : 'api/tasks' + (math ? '?collection=all' : query),
    content: JSON.stringify({...site, ...catalog, publishedTasks}).replaceAll('<', '\\u003c')
  }
  const html = template.replace(/{{(\w+)}}/g, (_, key) => labels[key])
  return {name: site.name, query, html}
}

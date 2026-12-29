import {readFileSync} from 'node:fs'
import {welcomeContent} from './welcome-content.mjs'
import {catalogs} from './catalog.mjs'

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
const files = ['style.css', 'app.js', 'welcome.js', 'art.js', 'drawers.mjs', 'summit.webp', 'LICENSE-Ascend-Atlas.txt']
const types = {css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', webp: 'image/webp', txt: 'text/plain'}

// Pages and the two local servers share the same asset list. Forms differ by provider.
export function communityAssets(community) {
  return new Map(files.map(file => {
    const path = file === 'drawers.mjs' && community !== 'math' ? 'paper-atlas/' + file : file
    return [file, {source: new URL(path, import.meta.url), type: types[file.split('.').at(-1)]}]
  }))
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
    platformLinks: community === 'infra' ? `
          <a href="https://vogtsw.github.io/ascend-atlas/" target="_blank" rel="noopener">Ascend Atlas ↗</a>
          <a href="https://docs.nvidia.com/cuda/" target="_blank" rel="noopener">CUDA 文档 ↗</a>` : '',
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

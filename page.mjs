import {readFileSync} from 'node:fs'
import {welcomeContent, infraSubsites} from './welcome-content.mjs'
import {catalogs} from './catalog.mjs'
import {sites} from './hub/communities.mjs'

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
const files = ['style.css', 'app.js', 'welcome.js', 'art.js', 'drawers.mjs', 'summit.webp', 'resonance.webp', 'kinematics.webp', 'LICENSE-Ascend-Atlas.txt']
const types = {css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', webp: 'image/webp', txt: 'text/plain'}

// Pages and the two local servers share the same asset list. Forms differ by provider.
export function communityAssets(community) {
  const artwork = {music:'resonance.webp', robotics:'kinematics.webp'}
  const assets = community === 'infra' ? [...files, 'ascend-atlas.mjs']
    : files.filter(file => !file.endsWith('.webp') || file === (artwork[community] || 'summit.webp'))
  if (artwork[community]) assets.push('motion.js', 'motion.css', community + '.js')
  const filesByName = new Map(assets.map(file => {
    const path = file === 'drawers.mjs' && community !== 'math' ? 'paper-atlas/' + file : file
    return [file, {source: new URL(path, import.meta.url), type: types[file.split('.').at(-1)]}]
  }))
  filesByName.set(community + '.svg', {
    source: new URL('./hub/marks/' + community + '.svg', import.meta.url), type: 'image/svg+xml'
  })
  return filesByName
}

function entryLinks(community, repo, track) {
  const labels = {
    entryLinks: '<a class="skyEnter" href="#tasks"><span data-en="Explore community">进入社区</span><svg><use href="#arrow"/></svg></a>',
    trackGuide: '', platformLinks: ''
  }
  if (community !== 'infra') return labels
  const tracks = sites.find(site => site.id === community)?.tracks || []
  const ascend = tracks.find(item => item.id === 'ascend')
  const cuda = tracks.find(item => item.id === 'cuda')
  if (!ascend || !cuda) return labels
  const external = 'target="_blank" rel="noopener noreferrer"'
  if (!track) {
    const platforms = [ascend, cuda].map(platform => {
      const landing = repo ? './' + platform.id + '/' : platform.siteUrl
      return `<div>
          <a class="skyEnter" href="${landing}">${platform.name} Atlas<svg><use href="#arrow"/></svg></a>
          <a href="${landing}#tasks"><span data-en="Community tasks">社区任务</span><svg><use href="#arrow"/></svg></a>
        </div>`
    })
    labels.entryLinks = `<div class="platformPaths">${platforms.join('')}</div>`
  } else {
    labels.entryLinks = '<a class="skyEnter" href="#tasks"><span data-en="Browse tasks">进入任务广场</span><svg><use href="#arrow"/></svg></a>'
    if (track === 'ascend') {
      labels.entryLinks = `<div class="platformPaths"><div>${labels.entryLinks}</div>
        <div><a class="skyEnter" href="${ascend.url}" ${external}><span data-en="Original site">进入原站</span><svg><use href="#external"/></svg></a></div>
      </div>`
    }
  }
  if (track !== 'cuda') {
    labels.trackGuide = `<a href="${ascend.mcpGuide}" ${external}>Ascend MCP<svg><use href="#external"/></svg></a>`
    labels.platformLinks = `<button id="ascendLatest" data-issues="${ascend.issues}">最新昇腾任务</button>
          <a href="${ascend.url}" ${external}>Ascend Atlas ↗</a>`
  }
  if (track !== 'ascend') {
    labels.trackGuide += `<a href="${cuda.mcpGuide}" ${external}>CUDA MCP<svg><use href="#external"/></svg></a>`
    labels.platformLinks += `<a href="${cuda.siteUrl}#tasks" ${external}>CUDA Atlas ↗</a><a href="https://docs.nvidia.com/cuda/" ${external}>CUDA 文档 ↗</a>`
  }
  return labels
}

export function renderPage(community, repo = '', publishedTasks, {track = '', assets, destination} = {}) {
  const {trackMark, ...catalog} = catalogs[community]
  const site = {...welcomeContent[community]}
  const math = community === 'math'
  const parentQuery = !repo && !math ? '?community=' + community : ''
  const query = parentQuery && track ? parentQuery + '&subsite=' + track : parentQuery
  const hub = repo ? (track ? '../../' : '../') : 'http://127.0.0.1:4180/'
  const parent = repo ? '../' : './' + parentQuery
  if (track) {
    const child = infraSubsites[track]
    Object.assign(site, child, {
      labTitle: ['查询' + child.subject + '任务', 'Search ' + child.name],
      api: [{label: ['本站任务', 'Site tasks'], params: {track}}]
    })
    catalog.library = catalog.library.filter(([platform]) => platform.toLowerCase() === track)
    if (track === 'ascend') catalog.featured = catalog.featured.filter(([, name]) => name !== 'NCCL Tests')
  }
  const sections = math
    ? {posts: '社区讨论', pending: '待核实'}
    : {reports: '复现报告', audit: '质疑与回应', posts: '社区讨论'}
  const assetRoot = assets || (parentQuery ? './community/' : track ? '../' : './')
  const markUrl = assetRoot + community + '.svg'
  const labels = {
    community, repo, query: query.replaceAll('&', '&amp;'),
    mark: track ? `<svg viewBox="0 0 32 32" aria-hidden="true">${trackMark}</svg>` : `<img src="${markUrl}" alt="">`,
    favicon: track ? '' : `<link rel="icon" href="${markUrl}" type="image/svg+xml">`,
    name: site.name, subject: site.subject, wordmark: site.name.toUpperCase(),
    title: site.title[0], titleEn: site.title[1], intro: site.intro[0], introEn: site.intro[1],
    special: catalog.special, specialLabel: catalog.specialLabel, specialEn: catalog.specialEn,
    libraryLabel: catalog.libraryLabel,
    tasksLabel: math ? '论文开放问题' : '任务广场',
    tasksEn: math ? 'Paper problems' : 'Tasks',
    publish: math ? '推荐问题' : '发起复现',
    guide: math ? '收录标准' : '核查指南',
    hidden: repo ? 'hidden' : '',
    ...entryLinks(community, repo, track),
    communityTabs: repo ? '' : Object.entries(sections).map(([id, title]) => `<a href="#${id}">${title}</a>`).join(''),
    backUrl: track ? parent : hub, backLabel: track ? 'Infra' : '社区总站',
    repoLink: community === 'infra' && !track
      ? '<a class="infraRepo" href="https://github.com/xatlas-ai/atlas-commons" target="_blank" rel="noopener noreferrer">GitHub ↗</a>'
      : '',
    landingHome: community === 'infra' ? '' : `<a class="skyRepo" href="${hub}" aria-label="社区总站">
          <svg><use href="#home"/></svg><span data-en="Atlas Commons">社区总站</span>
        </a>`,
    assets: assetRoot,
    feed: repo ? 'tasks.json' : 'atlas.json' + parentQuery,
    feedTitle: repo ? 'Tasks' : 'Atlas',
    download: repo ? 'tasks.json' : 'api/tasks' + (math ? '?collection=all' : parentQuery) + (track ? '&amp;track=' + track : ''),
    content: JSON.stringify({...site, ...catalog, track, query, publishedTasks}).replaceAll('<', '\\u003c')
  }
  labels.animation = ['music','robotics'].includes(community)
    ? `<link rel="stylesheet" href="${labels.assets}motion.css">
  <script defer src="${labels.assets}motion.js"></script>
  <script defer src="${labels.assets}${community}.js"></script>` : ''
  let layout = template
  if (destination) {
    // Published community content belongs to the standalone repository.
    labels.content = JSON.stringify({...site, query, destination}).replaceAll('<', '\\u003c')
    layout = layout.slice(0,layout.indexOf('  <div id="directory"')) + '</body>\n</html>'
    labels.entryLinks = labels.entryLinks.replace('href="#tasks"', 'href="' + destination + '#tasks"')
    layout = layout.replace(/.*(?:drawers\.mjs|art\.js|app\.js).*\n/g,'')
      .replace('<head>', `<head><script src="../enter.js" data-destination="${destination}"></script>`)
      .replaceAll('<a href="#', '<a href="' + destination + '#')
      .replace('href="./{{feed}}"', 'href="' + destination + 'tasks.json"')
      .replaceAll('href="./llms.txt', 'href="' + destination + 'llms.txt')
  }
  const html = layout.replace(/{{(\w+)}}/g, (_, key) => labels[key])
  return {name: site.name, query, html}
}

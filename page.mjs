import {readFileSync} from 'node:fs'
import {welcomeContent, infraSubsites} from './welcome-content.mjs'
import {catalogs} from './catalog.mjs'
import {sites} from './hub/communities.mjs'
import {branches} from './hub/branches.mjs'
import {installInfo, installText} from './hub/install-prompt.mjs'

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const files = ['style.css', 'app.js', 'welcome.js', 'art.js', 'drawers.mjs', 'summit.webp', 'resonance.webp', 'kinematics.webp', 'LICENSE-Ascend-Atlas.txt']
const types = {css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', webp: 'image/webp', txt: 'text/plain'}

// Pages and the two local servers share the same asset list. Forms differ by provider.
export function communityAssets(community) {
  const artwork = {music:'resonance.webp', robotics:'kinematics.webp'}
  const assets = community === 'infra' ? [...files, 'ascend-atlas.mjs']
    : files.filter(file => !file.endsWith('.webp') || file === (artwork[community] || 'summit.webp'))
  if (artwork[community]) assets.push('motion.js', 'motion.css', community + '.js')
  if (community === 'robotics') assets.push('robotics-setup.js', 'robotics-setup.css')
  const filesByName = new Map(assets.map(file => {
    let path = file === 'drawers.mjs' && community !== 'math' ? 'paper-atlas/' + file : file
    if (file.startsWith('robotics-setup.')) path = 'hub/robotics/' + file
    return [file, {source: new URL(path, import.meta.url), type: types[file.split('.').at(-1)]}]
  }))
  filesByName.set(community + '.svg', {
    source: new URL('./hub/marks/' + community + '.svg', import.meta.url), type: 'image/svg+xml'
  })
  if (community === 'infra') filesByName.set('infra.js', {
    source: new URL('./hub/infra.js', import.meta.url), type: types.js
  })
  return filesByName
}

function entryLinks(community, repo, track) {
  const entry = community === 'robotics' ? branches.robotics + '#issues' : '#tasks'
  const labels = {
    entryLinks: `<a class="skyEnter" href="${entry}"><span data-en="Explore community">进入社区</span><svg><use href="#arrow"/></svg></a>`,
    trackGuide: '', platformLinks: ''
  }
  if (community !== 'infra') return labels
  const tracks = sites.find(site => site.id === community)?.tracks || []
  const ascend = tracks.find(item => item.id === 'ascend')
  const cuda = tracks.find(item => item.id === 'cuda')
  if (!ascend || !cuda) return labels
  const external = 'target="_blank" rel="noopener noreferrer"'
  if (!track) {
    const platforms = [ascend, cuda].map(platform =>
      `<div><a class="skyEnter" href="${repo ? './' + platform.id + '/' : platform.siteUrl}">${platform.name} Atlas<svg><use href="#arrow"/></svg></a></div>`)
    labels.entryLinks = `<div class="platformPaths">${platforms.join('')}</div>`
    return labels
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
  const robotics = community === 'robotics'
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
    issueLink: '', projectLink: '',
    publish: math ? '推荐问题' : '发起复现',
    guide: math ? '收录标准' : '核查指南',
    hidden: repo ? 'hidden' : '',
    ...entryLinks(community, repo, track),
    communityTabs: repo ? '' : Object.entries(sections).map(([id, title]) => `<a href="#${id}">${title}</a>`).join(''),
    backUrl: track ? parent : hub, backLabel: track ? 'Infra' : '社区总站',
    repoLink: '',
    landingHome: community === 'infra' ? '' : `<a class="skyRepo" href="${hub}" aria-label="社区总站">
          <svg><use href="#home"/></svg><span data-en="Atlas Commons">社区总站</span>
        </a>`,
    assets: assetRoot, quickMode: '', quickSetup: '', promptMode: '', modeTitle: '', labScopes: '',
    agentTab: robotics ? '手动配置' : '接入 Agent', agentTabEn: robotics ? 'Manual setup' : 'Connect agent',
    agentSelected: String(!robotics), manualHidden: robotics ? 'hidden' : '',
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
  if (robotics) {
    labels.issueLink = `<a href="${branches.robotics}#issues" data-en="Open issues">开源任务</a> ·`
    labels.tasksLabel = '复现实验'
    labels.tasksEn = 'Experiments'
    labels.projectLink = `<a href="${branches.robotics}#projects" data-en="Projects">开源项目</a> ·`
    const guide = repo ? './install.md' : './install.md?community=robotics'
    const url = repo ? 'https://' + repo.replace('/', '.github.io/') + '/robotics/install.md'
      : 'http://127.0.0.1:4179/install.md?community=robotics'
    labels.animation += `
  <link rel="alternate" type="application/json" href="${branches.robotics}issues.json" title="Robotics issues">
  <link rel="alternate" type="application/json" href="${branches.robotics}projects.json" title="Robotics projects">
  <link rel="alternate" type="text/markdown" title="Robotics MCP" href="${guide}">
  <link rel="stylesheet" href="${assetRoot}robotics-setup.css">
  <script defer src="${assetRoot}robotics-setup.js"></script>`
    labels.quickMode = '<button data-mode="quick" aria-pressed="true" data-en="Connect MCP">接入 MCP</button>'
    labels.promptMode = '<button data-mode="prompt" aria-pressed="false" data-en="Prompts">示例指令</button>'
    labels.modeTitle = '<h2 id="modeTitle"></h2>'
    labels.labScopes = `<div id="labScopes" data-directory="${branches.robotics}" role="group" aria-label="查询范围">
            <button data-scope="issues" data-en="Open issues">开源任务</button>
            <button data-scope="projects" data-en="Projects">开源项目</button>
            <button data-scope="tasks" data-en="Experiments">复现实验</button>
          </div>`
    labels.quickSetup = `<div class="connectBody" id="quickSetup">
        <div class="setupCaption">
          <h2 data-en="Install with your agent">让 Agent 安装</h2>
          <a href="${guide}" target="_blank" rel="noopener"><span data-en="Setup guide">配置指南</span><svg><use href="#external"/></svg></a>
        </div>
        <p class="setupHint" data-en="Click Deploy and paste into your agent. Verify once installed.">点「一键部署」复制给 Agent，安装后验证连接。</p>
        <div class="setupPrompt">
          <p id="deployPrompt" data-en="Follow ${url} to set up Robotics Atlas MCP and verify the connection by fetching the Reacher-v5 task.">请按 ${url} 在当前 Agent 中部署 Robotics Atlas MCP，并读取 Reacher-v5 任务验证连接。</p>
          <div class="setupActions">
            <button id="deployRobotics" aria-describedby="deployPrompt">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>
              <span data-en="Deploy">一键部署</span>
            </button>
            <button id="verifyRobotics">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3.5 5.5V11c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5.5Z"/><path d="m8 12 2.6 2.6L16 9"/></svg>
              <span data-en="Verify">一键验证</span>
            </button>
          </div>
        </div>
        <div id="setupStatus" role="status"></div>
        <div id="verifyFallback" hidden>
          <p id="verifyPrompt" data-en='Use the connected Atlas MCP to call search_tasks({"community":"robotics","q":"Reacher-v5"}) and get_task({"community":"robotics","id":3}). Report the returned title and success criteria, or where the check failed.'>请用已接入的 Atlas MCP 调用 search_tasks({"community":"robotics","q":"Reacher-v5"}) 和 get_task({"community":"robotics","id":3})，报告实际返回的标题和到位判据，或指出失败步骤。</p>
          <button id="copyVerify" data-en="Copy verification prompt">复制验证指令</button>
        </div>
      </div>`
  }
  // The Infra landing is a platform selector. Only the two child sites own directories.
  if (community === 'infra' && !track) {
    const platforms = ['ascend', 'cuda']
    labels.content = JSON.stringify(Object.fromEntries(platforms.map(id => [id, installText(id)])))
    layout = template.slice(0, template.indexOf('    <section class="connect"'))
      .replace(/.*(?:drawers\.mjs|art\.js|app\.js).*\n/g,'')
      .replace('welcome.js', 'infra.js')
      .replace('</head>', platforms.map(id => `  <link rel="alternate" type="text/markdown" title="${installInfo(id).title}" href="${installInfo(id).guide}">`).join('\n') + '\n</head>')
      + `    <section class="connect infraSetup" aria-label="MCP">
      <div class="connectTop">
        <div class="connectModes" role="group" aria-label="MCP">
          <button data-platform="ascend" aria-pressed="true">Ascend MCP</button>
          <button data-platform="cuda" aria-pressed="false">CUDA MCP</button>
        </div>
        <small class="publicOnly"><b></b><span data-en="Local · No API key">本地接入 · 无需 API Key</span></small>
      </div>
      <div class="connectBody">
        <p id="connectHelp" data-en="Send the prompt to your agent. Searches are not recorded. Starting a task sends encrypted, sanitized progress by default.">复制提示词发给你的 Agent。查询不记录，开始任务后默认加密上传脱敏进度。</p>
        <div class="connectCode">
          <p id="connectText" aria-live="polite">${installText('ascend').zh}</p>
          <button id="connectCopy" aria-live="polite">
            <svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>
            <span>复制提示词</span>
          </button>
        </div>
      </div>
    </section>
  </main>
</body>
</html>`
  }
  if (destination) {
    // Published community content belongs to the standalone repository.
    labels.content = JSON.stringify({...site, query, destination}).replaceAll('<', '\\u003c')
    layout = layout.slice(0,layout.indexOf('  <div id="directory"')) + '</body>\n</html>'
    labels.entryLinks = labels.entryLinks.replace('href="#tasks"', 'href="' + destination + '#tasks"')
    layout = layout.replace(/.*(?:drawers\.mjs|art\.js|app\.js).*\n/g,'')
      .replace('<head>', `<head><script src="../enter.js" data-destination="${destination}"></script>`)
      .replaceAll('<a href="#', '<a href="' + destination + '#')
      .replace('href="./{{feed}}"', 'href="' + destination + 'tasks.json"')
      .replaceAll('href="./llms.txt', 'href="' + (robotics ? './' : destination) + 'llms.txt')
  }
  const html = layout.replace(/{{(\w+)}}/g, (_, key) => labels[key])
  return {name: site.name, query, html}
}

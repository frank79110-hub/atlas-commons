import {copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {frontends} from './frontends.mjs'
import {domainTasks} from '../paper-atlas/domains.mjs'
import {classify} from '../paper-atlas/classification.mjs'
import {communityAssets, renderPage} from '../page.mjs'
import {ascendTaskUrl, sites} from './communities.mjs'
import {branches, indexRows} from './branches.mjs'

const output = process.argv[2] || '_site'
const publicUrl = process.env.ATLAS_PUBLIC_URL?.trim()
const repo = process.env.GITHUB_REPOSITORY
if (!/^[\w-]+\/[\w.-]+$/.test(repo) || repo.endsWith('/.') || repo.endsWith('/..')) {
  throw Error('Set GITHUB_REPOSITORY to owner/repository')
}
const source = file => new URL(file, import.meta.url)
const write = (file, content) => writeFileSync(join(output, file), content)
const version = process.env.GITHUB_SHA?.slice(0, 12) || ''
const assetDir = version && /^[a-f0-9]+$/i.test(version) ? `assets-${version}/` : ''

function publishPage({id, name, tracks}, rows, track) {
  const path = track ? `${id}/${track.id}/` : `${id}/`
  const hub = track ? '../../' : '../'
  const options = {assets: (track ? '../' : './') + assetDir}
  if (track) options.track = track.id
  mkdirSync(join(output, path), {recursive: true})
  write(path + 'index.html', renderPage(id, repo, rows, options).html)
  write(path + 'tasks.json', JSON.stringify(rows))
  const links = track
    ? 'Parent community: ../llms.txt\n' + (track.url ? `External resource: ${track.url}\n` : '')
    : (tracks || []).map(item => {
      const root = item.id === 'ascend' ? item.siteUrl : './' + item.id + '/'
      return `${item.name}: ${root} (${root}llms.txt)\n`
    }).join('')
  const filter = {community: id, track: track?.id}
  if (id === 'infra' && !track) {
    write(path + 'llms.txt', `# Infra Atlas
Choose the requested platform. Each platform has a separate local MCP server and task identifiers.
${tracks.map(t => `- ${t.name} Atlas: ${t.siteUrl} | Install: ${t.mcpGuide} | Tools: ${t.docs}`).join('\n')}
Use only read-only searches for setup verification. Do not start a task or enable recording.
Read-only task index: ./tasks.json
`)
  } else write(path + 'llms.txt', `# ${track ? name + ' / ' + track.name : name}
Read-only tasks: ./tasks.json (array). Resolve URLs relative to this document.
Use the source field for the original reference.
${links}For MCP setup and contributions see ${hub}llms.txt. After starting Atlas Commons, use:
get_community({"community":"${id}"})
search_tasks(${JSON.stringify(filter)})
${id === 'infra' && (!track || track.id === 'ascend') ? `search_tasks({"community":"infra","track":"ascend","q":"Ascend Atlas"}) reads indexed reproductions.
list_ascend_tasks({}) reads recent open tasks from vogtsw/ascend-atlas on GitHub. Follow source for each upstream issue.
See the ascend track in ${hub}communities.json for the original site, issues and native MCP guide.
` : ''}`)
  return {docs: './' + path + 'llms.txt', tasksUrl: './' + path + 'tasks.json', count: rows.length}
}

function publishCommunity(site, rows) {
  const url = './' + site.id + '/'
  const assets = join(output, site.id, assetDir)
  mkdirSync(assets, {recursive: true})
  for (const [file, asset] of communityAssets(site.id)) {
    if (site.id === 'infra' && !['style.css','infra.js','infra.svg','summit.webp','LICENSE-Ascend-Atlas.txt'].includes(file)) continue
    copyFileSync(asset.source, join(assets, file))
  }
  const tracks = site.tracks?.map(track => {
    const selected = rows.filter(task => task.track === track.id)
    if (track.id === 'cuda') {
      const tasksUrl = url + 'cuda/tasks.json'
      write(tasksUrl, JSON.stringify(selected))
      return {...track, tasksUrl, communityUrl:branches.cuda, count:selected.length}
    }
    if (track.id === 'ascend') {
      const tasksUrl = url + track.id + '/tasks.json'
      write(tasksUrl, JSON.stringify(selected))
      return {...track, tasksUrl, count: selected.length}
    }
    const local = selected.map(task => ({...task, href: './?task=' + task.id + '#tasks'}))
    return {...track, siteUrl: url + track.id + '/', ...publishPage(site, local, track)}
  })
  return {id: site.id, name: site.name, tracks, url, ...publishPage(site, rows)}
}

let html = readFileSync(source('index.html'), 'utf8').replace('<html lang="zh-CN">', `<html lang="zh-CN" data-repo="${repo}">`)
mkdirSync(output, {recursive: true})
cpSync(source('marks/'), join(output, 'marks'), {recursive: true})

const feeds = await frontends(output)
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
  const catalog = domainTasks
  const tasks = []
  const directory = sites.flatMap(site => {
    const {id, name, url: registeredUrl, tracks} = site
    if (Object.hasOwn(branches, id)) {
      const root = branches[id]
      const rows = indexRows(id, feeds[id])
      tasks.push(...rows)
      if (id !== 'math') {
        const path = id + '/'
        const assets = join(output, path, assetDir)
        mkdirSync(assets, {recursive:true})
        for (const [file, asset] of communityAssets(id)) {
          if (!['app.js','art.js','drawers.mjs'].includes(file)) copyFileSync(asset.source, join(assets,file))
        }
        const options = {assets:'./'+assetDir, destination:root}
        write(path+'index.html',renderPage(id,repo,undefined,options).html)
        write(path+'tasks.json', JSON.stringify(rows))
        let docs = '# '+name+' Atlas\nCommunity: '+root+'\nTasks: '+root+'tasks.json\nAgent guide: '+root+'llms.txt\n'
        if (id === 'robotics') {
          copyFileSync(source('robotics/install.md'), join(output, path, 'install.md'))
          docs += 'Deploy and verify Robotics via Atlas Commons MCP: ./install.md\n'
          docs += `Open GitHub issues: ${root}issues.json\nsearch_robotics_issues({"goodFirstIssue":true,"limit":5})\n`
          docs += `Open-source projects: ${root}projects.json | Sources: ${root}sources.md\nsearch_robotics_projects({"q":"SLAM","limit":20})\n`
        }
        write(path+'llms.txt', docs)
      }
      return [{id,name,url:'./'+id+'/',communityUrl:root,count:rows.length,docs:root+'llms.txt',tasksUrl:root+'tasks.json',
        projectsUrl:site.projectsUrl,issuesUrl:site.issuesUrl}]
    }
    if (Object.hasOwn(catalog, id)) {
      const url = './' + id + '/'
      // Local-only sample tasks have no destination in either published directory.
      const rows = catalog[id].filter(item => id !== 'infra' || (item.track === 'ascend' && item.ascendIssue)).map(item => {
        const task = classify(item)
        const track = tracks?.find(item => item.id === task.track)
        const row = {...task, community: id, posts: []}
        if (track?.id === 'ascend' && task.ascendIssue) {
          const linked = {...row, href: ascendTaskUrl(task.ascendIssue)}
          tasks.push(linked)
          return linked
        }
        const detail = (track && track.id !== 'ascend' ? track.id + '/' : '') + '?task=' + task.id + '#tasks'
        tasks.push({...row, href: url + detail})
        return {...row, href: './' + detail}
      })
      if (id === 'infra') {
        const cuda = indexRows('cuda', feeds.cuda)
        rows.push(...cuda)
        tasks.push(...cuda)
      }
      return [publishCommunity(site, rows)]
    }
    if (registeredUrl.startsWith('https://')) return [{id, name, url: registeredUrl, external: true}]
    return []
  })
  write('tasks.json', JSON.stringify({tasks, offline: []}))
  write('communities.json', JSON.stringify(directory))
  write('llms.txt', `# Atlas Commons
Read-only tasks: ./tasks.json
Community directory: ./communities.json
Robotics MCP installation and read-only verification: ./robotics/install.md
Robotics GitHub issues: ${branches.robotics}issues.json | Local MCP: search_robotics_issues({"goodFirstIssue":true,"limit":5})
Robotics projects: ${branches.robotics}projects.json | Local MCP: search_robotics_projects({"q":"SLAM","limit":20})
Communities: ${directory.map(site => site.id).join(', ')}.
Each track's siteUrl opens its community. Use docs for agent instructions and tasksUrl for the Commons task index.
Resolve these files relative to this document. Task href opens the community detail page. The source field links to the original reference.

For local MCP and contributions, run with Git and Node.js 22+:
git clone ${github}.git
node ${repo.split('/')[1]}/hub/server.mjs

Once started, use Streamable HTTP at http://127.0.0.1:4180/mcp on that machine.
Read http://127.0.0.1:4180/llms.txt for local tools and write rules.
`)
}

write('index.html', html.replace('href="./style.css"', 'href="./style.css?v=' + version + '"')
  .replace('src="./hub.js"', 'src="./hub.js?v=' + version + '"'))
for (const file of ['hub.js', 'branches.mjs', 'enter.js', 'style.css', 'atlas-chart-wide.webp', 'atlas-chart-mobile.webp']) {
  copyFileSync(source(file), join(output, file))
}

// Anonymous usage controls on each public community entry, independent of Session delivery.
for(const [dir,id] of [['infra/ascend','ascend'],['infra/cuda','cuda'],['music','music'],['math','math']]){
 const page=join(output,dir,'index.html')
 const text=readFileSync(page,'utf8')
 if(!text.includes('</head>'))throw Error('Missing community header '+dir)
 writeFileSync(page,text.replace('</head>','<script defer src="./atlas-usage.js?v=220" data-atlas="'+id+'"></script></head>'))
 copyFileSync(source('atlas-usage.js'),join(output,dir,'atlas-usage.js'))
 const guide=join(output,dir,'llms.txt')
 const docs=readFileSync(guide,'utf8')
 if(!docs.includes('ATLAS_DAILY_METRICS=0'))writeFileSync(guide,docs+'\nMCP counts first activation and anonymous task-active clients by Beijing day. Set ATLAS_DAILY_METRICS=0 to disable.\n')
 if(id==='ascend'||id==='cuda'){
  const manual=join(output,dir,'install.md')
  writeFileSync(manual,readFileSync(manual,'utf8')+'\nMCP 默认按日随机标识统计首次连接与成功读取任务的客户端数，不收集对话、凭据或设备指纹。关闭匿名统计请在 MCP 环境中设置 ATLAS_DAILY_METRICS=0 并重启。\n')
 }
}

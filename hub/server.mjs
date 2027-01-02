import http from 'node:http'
import {readFileSync, readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {handleMcp, publicHub} from './mcp.mjs'
import {searchRoboticsProjects} from './robotics/projects.mjs'
import {searchRoboticsIssues} from './robotics/issues.mjs'
import {verifyRobotics} from './robotics/verify.mjs'
import {sites, taskIds, trackIds, load, profile} from './communities.mjs'
import {publish, contributionList} from './contributions.mjs'
import {listAscendTasks} from '../ascend-atlas.mjs'

const discovery = {
  name: 'Atlas Commons',
  mcp: {url: '/mcp', transport: 'streamable-http', contributions: 'get_community.tools'},
  docs: '/llms.txt',
  communities: '/api/communities',
  community: '/api/communities/{id}',
  communityTasks: '/api/communities/{id}/tasks',
  tasks: '/api/tasks',
  parameters: {
    community: taskIds,
    track: trackIds,
    includePending: 'true to include unverified proposals',
    q: 'Case-insensitive substring',
    view: 'brief for id, community, track (when applicable), title, field, href, status and postCount. Omit for full records.'
  }
}
const children=[]
async function startSite(url,script){
  try {
    await fetch(url,{signal:AbortSignal.timeout(1500)})
  } catch {
    const child=spawn(process.execPath,[fileURLToPath(new URL(script,import.meta.url))],{stdio:'inherit',windowsHide:true})
    children.push(child)
  }
}
const bundled = new Map([
  ['http://127.0.0.1:4178/', '../server.mjs'],
  ['http://127.0.0.1:4179/', '../paper-atlas/server.mjs']
])
// Infra, Music and Robotics share one process, each with its own task feed and log.
const origins = new Set(sites.map(site => new URL('/', site.url).href))
await Promise.all([...bundled].filter(([url]) => origins.has(url)).map(([url, script]) => startSite(url, script)))
process.on('exit',()=>children.forEach(child=>child.kill()))
process.on('SIGINT',()=>process.exit())
function listCommunities() {
  return Promise.all(sites.map(profile))
}

function getCommunity({community}) {
  const site = sites.find(site => site.id === community)
  return site ? profile(site) : {error: 'Unknown community'}
}

async function searchTasks({community, track, q = '', includePending = false}, brief = true) {
  const selected = sites.filter(site => (!community || site.id === community) &&
    (!track || site.tracks?.some(item => item.id === track)))
  const data = await Promise.all(selected.map(load))
  const keyword = q.toLowerCase()
  const tasks = data.flatMap(site => site.tasks).filter(task => {
    if (track && task.track !== track) return false
    if (!includePending && task.status === 'pending') return false
    const fields = [task.title, task.problem, task.field, task.paper, task.authors, task.source, task.track, task.discipline]
    return fields.join(' ').toLowerCase().includes(keyword)
  })
  const offline = data.filter(site => site.state === 'offline').map(site => site.name)
  if (!brief) return {tasks, offline}
  return {
    tasks: tasks.map(({id, community, track, title, field, href, posts, status, ascendIssue, source}) => ({
      id, community, track, title, field, href, status, postCount: posts.length,
      ...(ascendIssue && {ascendIssue, source})
    })),
    offline
  }
}

async function getTask({community, id}) {
  const site = await load(sites.find(site => site.id === community))
  if (site.state === 'offline') return {error: 'Community offline'}
  return site.tasks.find(task => task.id === id) ?? {error: 'Task not found'}
}

const actions = {
  list_communities: listCommunities,
  get_community: getCommunity,
  search_tasks: searchTasks,
  search_robotics_projects: searchRoboticsProjects,
  search_robotics_issues: searchRoboticsIssues,
  list_ascend_tasks: () => listAscendTasks(async () => {
    const result = await searchTasks({community: 'infra', track: 'ascend'})
    return result.tasks
  }),
  get_task: getTask,
  async list_contributions(args) {
    const {tasks, offline} = await searchTasks({community: args.community, track: args.track, includePending: true}, false)
    return {...contributionList(tasks, args), offline}
  },
  propose_task: args => publish('propose_task', args),
  submit_contribution: args => publish('submit_contribution', args),
  review_contribution: args => publish('review_contribution', args)
}
const files = new Map([
  ['/atlas-chart-wide.webp', ['atlas-chart-wide.webp', 'image/webp']],
  ['/atlas-chart-mobile.webp', ['atlas-chart-mobile.webp', 'image/webp']],
  // Previous night lights texture: NASA Earth Observatory, Black Marble 2016.
  ['/orbit.webp', ['orbit.webp', 'image/webp']],
  ['/orbit-portrait.webp', ['orbit-portrait.webp', 'image/webp']],
  ['/summit.webp', ['summit.webp', 'image/webp']],
  ['/', ['index.html', 'text/html']],
  ['/hub.js', ['hub.js', 'text/javascript']],
  ['/style.css', ['style.css', 'text/css']],
  ['/llms.txt', ['llms.txt', 'text/plain']]
])
for (const file of readdirSync(new URL('./marks/', import.meta.url))) {
  if (file.endsWith('.svg')) files.set('/marks/' + file, ['marks/' + file, 'image/svg+xml'])
}
http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost')
  res.setHeader('Cache-Control','no-store')
  if (url.pathname === '/mcp') return handleMcp(req, res, actions)
  if (url.pathname === '/api/robotics/verify') return verifyRobotics(req, res)
  if(url.pathname==='/'){
    res.setHeader('Vary','Accept')
    const acceptsJson = req.headers.accept?.split(',').some(range=>{
      const [type,...params] = range.trim().toLowerCase().split(/\s*;\s*/)
      const quality = params.find(param=>param.startsWith('q='))
      return type==='application/json' && (!quality || Number(quality.slice(2))>0)
    })
    if(acceptsJson && (req.method==='GET'||req.method==='HEAD')){
      res.setHeader('Content-Type','application/json; charset=utf-8')
      return res.end(JSON.stringify(discovery))
    }
  }
  if(files.has(url.pathname)){
    const [file,type]=files.get(url.pathname)
    res.setHeader('Content-Type',type.startsWith('image/')?type:type+'; charset=utf-8')
    return res.end(readFileSync(new URL(file,import.meta.url)))
  }
  const scoped = url.pathname.match(/^\/api\/communities\/([a-z0-9_-]+)(\/tasks)?$/)
  if(req.method!=='GET'||(!scoped && !['/api/communities','/api/tasks'].includes(url.pathname))){
    res.writeHead(404)
    return res.end()
  }
  res.setHeader('Content-Type','application/json; charset=utf-8')
  if (publicHub && req.headers.host === publicHub.host) {
    res.setHeader('Access-Control-Allow-Origin', '*')
  }
  const brief = url.searchParams.get('view') === 'brief'
  if (url.pathname === '/api/communities') {
    return res.end(JSON.stringify(brief ? sites : await listCommunities()))
  }
  if (scoped) {
    const site = sites.find(site => site.id === scoped[1])
    if (!site) {
      res.writeHead(404)
      return res.end(JSON.stringify({error: 'Unknown community'}))
    }
    if (!scoped[2]) return res.end(JSON.stringify(await profile(site)))
    if (!site.tasksUrl) {
      res.writeHead(404)
      return res.end(JSON.stringify({error: 'No task feed', url: site.url, docs: site.docs, mcp: site.mcp}))
    }
  }
  const args = {
    community: scoped?.[1] || url.searchParams.get('community'),
    track: url.searchParams.get('track')?.toLowerCase(),
    q: url.searchParams.get('q') || '',
    includePending: url.searchParams.get('includePending') === 'true'
  }
  res.end(JSON.stringify(await searchTasks(args, brief)))
}).listen(4180,'127.0.0.1',()=>console.log('Atlas Commons http://127.0.0.1:4180/'))

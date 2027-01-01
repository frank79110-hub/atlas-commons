import http from 'node:http'
import {readFileSync} from 'node:fs'
import papers from './papers.mjs'
import {domainTasks} from './domains.mjs'
import {communityAssets, renderPage} from '../page.mjs'
import {ascendSite, ascendTaskUrl} from '../hub/communities.mjs'
import {classify, matchesKeyword, publicationTypes} from './classification.mjs'
import {createSubmissionHandler, SubmissionError} from '../submissions.mjs'

process.chdir(import.meta.dirname)
const tracks = ['ascend', 'cuda']
const manifest = JSON.parse(readFileSync('atlas.json', 'utf8'))
const instructions = readFileSync('llms.txt', 'utf8')

function taskFields(community, {body, field, link}) {
  const publicationType = body.publicationType ?? 'unknown'
  if (typeof publicationType !== 'string' || !Object.hasOwn(publicationTypes, publicationType)) {
    throw new SubmissionError('请选择有效的发表类型')
  }
  const needsVenue = body.venue || ['journal', 'conference'].includes(publicationType)
  const year = body.year ? Number(body.year) : null
  if (year !== null && (!Number.isInteger(year) || year < 1000 || year > 9999)) {
    throw new SubmissionError('请填写四位发表年份')
  }
  const task = {
    title: field('title', 160), field: field('field', 20), problem: field('problem', 4000),
    status: 'open', posts: [], discipline: body.discipline == null ? '未分类' : field('discipline', 40),
    publicationType, venue: needsVenue ? field('venue', 200) : '', year
  }
  if (community === 'infra') {
    if (!tracks.includes(body.track)) throw new SubmissionError('Infra 任务的 track 须为 ascend 或 cuda')
    task.track = body.track
  } else if (body.track !== undefined) {
    throw new SubmissionError('仅 Infra 任务支持 track')
  }
  if (!community || body.paper) task.paper = field('paper', 300)
  if (!community || body.source) task.source = link('source')
  return task
}

function postFields({body, field, link}) {
  const kind = field('kind', 20)
  if (!manifest.tools.submit_contribution.kinds.includes(kind) && kind !== '独立复核') {
    throw new SubmissionError('未知的记录类型')
  }
  const post = {kind, content: field('content', 5000)}
  if (kind !== '讨论' || body.evidence) post.evidence = link('evidence')
  if (kind !== '讨论' || body.method) post.method = field('method', 3000)
  return post
}

function siteManifest(community) {
  if (!community) return manifest
  const tools = structuredClone(manifest.tools)
  for (const spec of Object.values(tools)) spec.url += '?community=' + community
  const proposal = tools.propose_task
  proposal.optional.push(...proposal.required)
  proposal.required = []
  if (community === 'infra') {
    proposal.required.push('track')
    proposal.tracks = tracks
  }
  return {version: manifest.version, community, tools}
}

function siteInstructions(community, name, query, track) {
  if (!community) return instructions
  let trackRule = ''
  if (community === 'robotics') trackRule = 'Deploy and verify Robotics via Atlas Commons MCP: /install.md?community=robotics\n'
  if (community === 'infra') {
    trackRule = track
      ? `Atlas Commons MCP: search_tasks({"community":"infra","track":"${track}"}). Include track="${track}" in new tasks.\n`
      : `Subsites: ${ascendSite} and ./?community=infra&subsite=cuda. New tasks require track ("ascend" or "cuda"). Filter by &track=ascend or &track=cuda.\n`
    if (track !== 'cuda') trackRule += 'Call list_ascend_tasks({}) via Atlas Commons MCP for recent open tasks on GitHub. Follow source for the upstream issue.\n'
  }
  const records = instructions.slice(instructions.indexOf('## Contributions'))
  return `# ${name}
Use JSON with UTF-8. Keep ${query} on every request. IDs and requestId values are scoped to this community.
GET /atlas.json${query} lists available tools and requirements.
GET /api/tasks${query} returns tasks and contributions. Optional filters include q, field and discipline.
POST /api/tasks${query} requires author, title, field and problem. Supply a testable goal, procedure and acceptance criteria.
${trackRule}Optional fields include paper, source (HTTP(S) URL), discipline (40 characters), publicationType, venue and year.
Use journal, conference, preprint or unknown for publicationType. Journal and conference submissions require venue.

${records.replaceAll('/api/posts', '/api/posts' + query)}`
}

function createSite(community) {
  const {name, query, html} = community ? renderPage(community) : {
    name: 'Paper Atlas', query: '', html: readFileSync('index.html', 'utf8')
  }
  const identity = community ? {community} : {}
  const rows = community ? domainTasks[community] : papers
  function prepare(task) {
    const result = classify(task)
    if (community) {
      result.community = community
      const path = community === 'infra' && task.track ? query + '&subsite=' + task.track : query
      result.href = task.ascendIssue ? ascendTaskUrl(task.ascendIssue) : path + '&task=' + task.id + '#tasks'
      result.status ??= 'open'
    }
    return result
  }
  const tasks = rows.map(prepare)
  if (!community) tasks.sort((a, b) => a.id - b.id)
  const submit = createSubmissionHandler(tasks, {
    log: community ? community + '.community.jsonl' : 'community.jsonl',
    classify: prepare,
    taskFields: input => taskFields(community, input),
    postFields: input => ({...identity, ...postFields(input)})
  })
  const docs = siteInstructions(community, name, query)
  return {tasks, submit, html, docs, manifest: siteManifest(community)}
}

// Only registered communities determine storage paths. The unscoped URL keeps its original log.
const sites = new Map([[null, createSite(null)]])
for (const id of Object.keys(domainTasks)) sites.set(id, createSite(id))
// Both platform sites share Infra's contribution log and stable task IDs.
const infraPages = new Map(tracks.map(track => {
  const {html, name, query} = renderPage('infra', '', undefined, {track})
  return [track, {html, docs: siteInstructions('infra', name, query, track)}]
}))
const assets = new Map(['infra','music','robotics'].flatMap(id => [...communityAssets(id)]))

const files = new Map([
  ['/art.js', 'text/javascript'], ['/app.js', 'text/javascript'], ['/style.css', 'text/css'],
  ['/classification.mjs', 'text/javascript'], ['/journals.mjs', 'text/javascript']
])
http.createServer(async (req, res) => {
  function send(code, data, type = 'application/json') {
    res.writeHead(code, {'Content-Type': type + '; charset=utf-8'})
    res.end(type === 'application/json' ? JSON.stringify(data) : data)
  }
  try {
    const {pathname, searchParams} = new URL(req.url, 'http://localhost')
    const community = searchParams.get('community')
    const site = sites.get(community)
    if (!site || searchParams.getAll('community').length > 1) return send(404, {error: '未知社区'})
    const subsite = searchParams.get('subsite')
    const page = subsite === null ? site : community === 'infra' && infraPages.get(subsite)
    if (!page || searchParams.getAll('subsite').length > 1) return send(404, {error: '未知小类站'})
    if (req.method === 'GET') {
      if (pathname === '/') return send(200, page.html, 'text/html')
      if (pathname === '/llms.txt') return send(200, page.docs, 'text/plain')
      if (pathname === '/install.md' && community === 'robotics') {
        return send(200, readFileSync(new URL('../hub/robotics/install.md', import.meta.url)), 'text/markdown')
      }
      if (pathname === '/atlas.json') return send(200, site.manifest)
      if (pathname.startsWith('/community/')) {
        const asset = assets.get(pathname.slice('/community/'.length))
        if (asset) return send(200, readFileSync(asset.source), asset.type)
      }
      if (files.has(pathname)) return send(200, readFileSync(pathname.slice(1)), files.get(pathname))
      if (pathname === '/api/tasks') {
        const {q = '', discipline, publicationType, journalRank, field, track = subsite} = Object.fromEntries(searchParams)
        if (subsite && track !== subsite) return send(400, {error: 'track 与当前小类站不匹配'})
        if (track && (community !== 'infra' || !tracks.includes(track))) {
          return send(400, {error: '仅 Infra 支持 track=ascend 或 track=cuda'})
        }
        const results = site.tasks.filter(task => {
          if (track && task.track !== track) return false
          if (discipline && task.discipline !== discipline) return false
          if (publicationType && task.publicationType !== publicationType) return false
          if (field && task.field !== field) return false
          if (journalRank) {
            if (task.publicationType !== 'journal') return false
            if ((task.journalRank || 'UNRANKED') !== journalRank.toUpperCase()) return false
          }
          return matchesKeyword(task, q)
        })
        return send(200, results)
      }
    }
    return site.submit(req, pathname, send)
  } catch {
    send(500, {error: '读取失败'})
  }
}).listen(4179, '127.0.0.1', () => console.log('http://127.0.0.1:4179/'))

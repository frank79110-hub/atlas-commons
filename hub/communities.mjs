import {readFileSync} from 'node:fs'
import {branches} from './branches.mjs'

const registry = JSON.parse(readFileSync(new URL('./communities.json', import.meta.url), 'utf8'))
const ids = new Set()

function httpUrl(value, base) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Missing community URL')
  const url = new URL(value, base)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw Error('Expected a public HTTP(S) URL without credentials')
  }
  return url.href
}

function register(id, name, seen, kind) {
  if (typeof id !== 'string' || !/^[a-z][a-z0-9_-]*$/.test(id) || seen.has(id)) {
    throw Error('Invalid or duplicate ' + kind + ' ID: ' + id)
  }
  if (typeof name !== 'string' || !name.trim()) throw Error('Missing name for ' + id)
  seen.add(id)
}

function withParameter(base, key, value) {
  const url = new URL(base)
  url.searchParams.set(key, value)
  return url.href
}

export const sites = registry.map(({id, name, url, docs, tasksUrl, mcp, manifest, tracks}) => {
  register(id, name, ids, 'community')
  const site = {id, name, url: httpUrl(url)}
  if (id === 'robotics') {
    site.projectsUrl = branches.robotics + 'projects.json'
    site.issuesUrl = branches.robotics + 'issues.json'
  }
  if (docs) site.docs = httpUrl(docs, site.url)
  if (mcp) site.mcp = httpUrl(mcp, site.url)
  if (tasksUrl) site.tasksUrl = httpUrl(tasksUrl, site.url)
  else site.external = true
  if (tracks) {
    const seen = new Set()
    site.tracks = tracks.map(track => {
      register(track.id, track.name, seen, 'track in ' + id)
      const entry = {id: track.id, name: track.name, siteUrl: withParameter(site.url, 'subsite', track.id)}
      if (site.docs) entry.docs = withParameter(site.docs, 'subsite', track.id)
      if (site.tasksUrl) entry.tasksUrl = withParameter(site.tasksUrl, 'track', track.id)
      if (track.url !== undefined) entry.url = httpUrl(track.url)
      if (track.external) {
        entry.siteUrl = httpUrl(track.url)
        entry.docs = httpUrl('llms.txt', entry.siteUrl)
      }
      if (track.issues) entry.issues = httpUrl(track.issues)
      if (track.mcpGuide) entry.mcpGuide = httpUrl(track.mcpGuide)
      return entry
    })
  }
  if (manifest) {
    site.manifest = httpUrl(manifest, site.url)
    if (!site.tasksUrl || new URL(site.manifest).origin !== new URL(site.url).origin) {
      throw Error('Expected a task feed and a same-origin contribution manifest for ' + id)
    }
  }
  return site
})

export const taskIds = sites.filter(site => site.tasksUrl).map(site => site.id)
export const contributorIds = sites.filter(site => site.manifest).map(site => site.id)
export const trackIds = [...new Set(sites.flatMap(site => site.tracks?.map(track => track.id) || []))]
export const ascendSite = sites.find(site => site.id === 'infra').tracks.find(track => track.id === 'ascend').siteUrl
export const ascendTasks = ascendSite + '#tasks'

export function ascendTaskUrl(issue) {
  return ascendTasks + '?q=%23' + issue
}

// A shared provider must confirm the requested community before we read or send any of its data.
function checkScope(endpoint, site, record) {
  const scope = new URL(endpoint).searchParams.get('community')
  if (scope && (scope !== site.id || record.community !== scope)) throw Error('Unexpected community')
}

// Registration is local to the hub. Only a registered site's own manifest can opt it in.
export async function contributionTools(site) {
  if (!site?.manifest) return {}
  try {
    const response = await fetch(site.manifest, {redirect: 'error', signal: AbortSignal.timeout(2500)})
    if (!response.ok) return {}
    const manifest = await response.json()
    checkScope(site.manifest, site, manifest)
    const {version, tools} = manifest
    if (version !== 1) return {}
    const enabled = {}
    for (const name of ['propose_task', 'submit_contribution', 'review_contribution']) {
      const spec = tools[name]
      if (!spec) continue
      const url = httpUrl(spec.url, site.manifest)
      if (new URL(url).origin !== new URL(site.url).origin) continue
      if (manifest.community && new URL(url).searchParams.get('community') !== site.id) continue
      if (name === 'submit_contribution' &&
          (!Array.isArray(spec.kinds) || !spec.kinds.every(kind => typeof kind === 'string'))) continue
      enabled[name] = {...spec, url}
    }
    return enabled
  } catch {
    return {}
  }
}

export function taskHref(site, task) {
  if (site.id === 'infra' && task.ascendIssue) return ascendTaskUrl(task.ascendIssue)
  if (task.href) return httpUrl(task.href, site.url)
  const track = site.tracks?.find(item => item.id === task.track)
  const url = new URL(track ? withParameter(site.url, 'subsite', track.id) : site.url)
  url.searchParams.set('task', task.id)
  let hash = '#tasks'
  if (task.status === 'pending') hash = '#pending'
  else if (!track && task.collection === 'millennium') hash = '#millennium'
  url.hash = hash
  return url.href
}

// A task feed may be an array or a hub response with a tasks array.
export async function load(site) {
  if (!site.tasksUrl) return {...site, state: 'external', tasks: []}
  try {
    const response = await fetch(site.tasksUrl, {signal: AbortSignal.timeout(2500)})
    if (!response.ok) throw Error('Task feed unavailable')
    const payload = await response.json()
    const rows = Array.isArray(payload) ? payload : payload.tasks
    const seen = new Set()
    const tasks = rows.map(task => {
      checkScope(site.tasksUrl, site, task)
      const {id, title, posts = []} = task
      if (!Number.isSafeInteger(id) || id < 1 || seen.has(id) || typeof title !== 'string' || !title.trim() || !Array.isArray(posts)) {
        throw Error('Invalid task record')
      }
      seen.add(id)
      const href = taskHref(site, task)
      return {...task, field: task.field || site.name, community: site.id, posts, href}
    })
    return {...site, state: 'online', tasks}
  } catch {
    return {...site, state: 'offline', tasks: []}
  }
}

export async function profile(site) {
  const [{tasks, state}, tools] = await Promise.all([load(site), contributionTools(site)])
  const count = state === 'online' ? tasks.filter(task => task.status !== 'pending').length : null
  return {...site, state, count, tools}
}

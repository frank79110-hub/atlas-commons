import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {branches} from '../branches.mjs'

const feed = branches.robotics + 'projects.json'
const cacheDuration = 10 * 60 * 1000
const compare = {
  stars: (a, b) => (b.stars ?? -1) - (a.stars ?? -1),
  pushed: (a, b) => (b.pushed || '').localeCompare(a.pushed || ''),
  repo: (a, b) => a.repo.localeCompare(b.repo)
}
let cache
let pending

function indexCatalog({updated, projects}) {
  if (typeof updated !== 'string' || !Array.isArray(projects)) throw Error('Invalid project catalog')
  const categories = new Set()
  const entries = projects.map(project => {
    const {repo, url, description, category, language, license, tags, topics, ros} = project
    if (![repo, url, category].every(value => typeof value === 'string' && value.trim())) {
      throw Error('Invalid project record')
    }
    if ([language, license, project.pushed].some(value => value != null && typeof value !== 'string')) {
      throw Error('Invalid project metadata')
    }
    categories.add(category)
    const text = [repo, description, category, language, license, tags, topics, ros].join(' ').toLowerCase()
    return {project, text}
  })
  return {updated, categories: [...categories].sort((a, b) => a.localeCompare(b, 'zh-CN')), entries}
}

async function fetchCatalog() {
  const response = await fetch(feed, {redirect: 'error', signal: AbortSignal.timeout(25000)})
  if (!response.ok) throw Error('Project catalog unavailable')
  const catalog = indexCatalog(await response.json())
  cache = {catalog, expires: Date.now() + cacheDuration}
  return catalog
}

async function loadCatalog() {
  const local = process.env.ROBOTICS_PUBLIC
  if (local) {
    const text = await readFile(join(local, 'projects.json'), 'utf8')
    return indexCatalog(JSON.parse(text))
  }
  if (cache?.expires > Date.now()) return cache.catalog
  if (!pending) pending = fetchCatalog().finally(() => { pending = undefined })
  return pending
}

export async function searchRoboticsProjects({
  q = '', category, language, license, archived, sort = 'stars', limit = 20, offset = 0
} = {}) {
  let catalog
  try {
    catalog = await loadCatalog()
  } catch {
    const source = process.env.ROBOTICS_PUBLIC ? 'ROBOTICS_PUBLIC/projects.json' : feed
    return {error: 'Unable to read the Robotics Atlas project catalog.', source}
  }
  const keywords = q.toLowerCase().split(/\s+/).filter(Boolean)
  const filters = Object.entries({category, language, license})
    .filter(([, value]) => value)
    .map(([key, value]) => [key, value.trim().toLowerCase()])
  const matches = []
  for (const {project, text} of catalog.entries) {
    if (archived !== undefined && project.archived !== archived) continue
    if (!filters.every(([key, value]) => project[key]?.toLowerCase() === value)) continue
    if (keywords.every(word => text.includes(word))) matches.push(project)
  }
  matches.sort(compare[sort])
  return {
    updated: catalog.updated, categories: catalog.categories,
    total: matches.length, offset, limit, projects: matches.slice(offset, offset + limit)
  }
}

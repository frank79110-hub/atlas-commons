import {catalogReader, exactFilters} from './catalog.mjs'

const loadCatalog = catalogReader('projects.json', indexCatalog, 'project catalog')
const compare = {
  stars: (a, b) => (b.stars ?? -1) - (a.stars ?? -1),
  pushed: (a, b) => (b.pushed || '').localeCompare(a.pushed || ''),
  repo: (a, b) => a.repo.localeCompare(b.repo)
}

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

export async function searchRoboticsProjects({
  q = '', category, language, license, archived, sort = 'stars', limit = 20, offset = 0
} = {}) {
  const catalog = await loadCatalog()
  if (catalog.error) return catalog
  const keywords = q.toLowerCase().split(/\s+/).filter(Boolean)
  const matchesFilters = exactFilters({category, language, license})
  const matches = []
  for (const {project, text} of catalog.entries) {
    if (archived !== undefined && project.archived !== archived) continue
    if (!matchesFilters(project)) continue
    if (keywords.every(word => text.includes(word))) matches.push(project)
  }
  matches.sort(compare[sort])
  return {
    updated: catalog.updated, categories: catalog.categories,
    total: matches.length, offset, limit, projects: matches.slice(offset, offset + limit)
  }
}

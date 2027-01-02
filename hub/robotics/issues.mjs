import {catalogReader, exactFilters} from './catalog.mjs'

const loadCatalog = catalogReader('issues.json', indexIssues, 'issue catalog')
const repoPattern = /^[\w.-]+\/[\w.-]+$/
const isoDate = /^\d{4}-\d{2}-\d{2}$/

function indexIssues({updated, repositories, issues}) {
  if (!isoDate.test(updated) || !Array.isArray(issues) || !Array.isArray(repositories) ||
      !repositories.every(repo => typeof repo === 'string' && repoPattern.test(repo))) {
    throw Error('Invalid issue catalog')
  }
  const repos = new Set(repositories)
  const categories = new Set()
  const kinds = new Set()
  const entries = issues.map(issue => {
    const {repo, number, title, url, labels, category, kind, goodFirstIssue, helpWanted} = issue
    if (!repos.has(repo) || !Number.isSafeInteger(number) || number < 1 ||
        url !== `https://github.com/${repo}/issues/${number}` ||
        !isoDate.test(issue.updated) || ![title, category, kind].every(value => typeof value === 'string' && value.trim()) ||
        !Array.isArray(labels) || !labels.every(label => typeof label === 'string') ||
        typeof goodFirstIssue !== 'boolean' || typeof helpWanted !== 'boolean') {
      throw Error('Invalid issue record')
    }
    categories.add(category)
    kinds.add(kind)
    const text = [repo, '#' + number, title, ...labels, category, kind].join(' ').toLowerCase()
    return {issue, text}
  })
  entries.sort((a, b) => b.issue.updated.localeCompare(a.issue.updated))
  return {
    updated, repositories, kinds: [...kinds],
    categories: [...categories].sort((a, b) => a.localeCompare(b, 'zh-CN')), entries
  }
}

export async function searchRoboticsIssues({
  q = '', repo, category, kind, goodFirstIssue, helpWanted, limit = 20, offset = 0
} = {}) {
  const catalog = await loadCatalog()
  if (catalog.error) return catalog
  const {updated, repositories, categories, kinds, entries} = catalog
  const keywords = q.toLowerCase().split(/\s+/).filter(Boolean)
  const matchesFilters = exactFilters({repo, category, kind})
  const matches = []
  for (const {issue, text} of entries) {
    if (goodFirstIssue !== undefined && issue.goodFirstIssue !== goodFirstIssue) continue
    if (helpWanted !== undefined && issue.helpWanted !== helpWanted) continue
    if (!matchesFilters(issue)) continue
    if (keywords.every(word => /^#\d+$/.test(word) ? word === '#' + issue.number : text.includes(word))) {
      matches.push(issue)
    }
  }
  return {
    updated, repositories, categories, kinds, total: matches.length, offset, limit,
    issues: matches.slice(offset, offset + limit)
  }
}

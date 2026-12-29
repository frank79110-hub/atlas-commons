import {directoryUrl, journals} from './journals.mjs'

export const publicationTypes = {
  journal: '期刊',
  conference: '会议',
  preprint: '预印本',
  unknown: '待补充'
}

// Only match complete names or unambiguous abbreviations within the journal list.
function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\s.,:–-]+/g, '')
}

const journalNames = new Map()
for (const journal of journals) {
  for (const value of [journal.name, journal.code]) {
    if (!value) continue
    const key = normalize(value)
    const ambiguous = journalNames.has(key) && journalNames.get(key) !== journal
    journalNames.set(key, ambiguous ? null : journal)
  }
}

export function lookupJournal(venue) {
  return journalNames.get(normalize(venue))
}

export function classify(task) {
  const publicationType = task.publicationType || 'unknown'
  const venue = task.venue || ''
  const journal = publicationType === 'journal' ? lookupJournal(venue) : null
  return {
    ...task,
    discipline: task.discipline || '未分类',
    publicationType,
    venue: journal?.code || journal?.name || venue,
    venueName: journal?.name || venue,
    journalRank: journal?.rank || null,
    rankSource: journal ? directoryUrl + '#page=' + journal.page : null
  }
}

export function matchesKeyword(task, query, post) {
  const terms = [
    task.id, task.title, task.paper, task.source, task.problem, task.field, task.discipline, task.track,
    task.venue, task.venueName, task.year, publicationTypes[task.publicationType],
    task.journalRank && 'CCF ' + task.journalRank, post?.author, post?.content
  ]
  return terms.join(' ').toLowerCase().includes(query.trim().toLowerCase())
}

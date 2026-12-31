// Only the published task feeds cross the repository boundary. Rebuild links from IDs.
export const branches = {
  cuda: 'https://xatlas-ai.github.io/xatlas-cuda/',
  math: 'https://xatlas-ai.github.io/xatlas-math/',
  music: 'https://xatlas-ai.github.io/xatlas-music/',
  robotics: 'https://xatlas-ai.github.io/xatlas-robotic/'
}

export function indexRows(id, rows) {
  const root = branches[id]
  if (!root || !Array.isArray(rows)) throw Error('Invalid community: ' + id)
  return rows.map(row => {
    const math = id === 'math'
    if (math ? !/^M\d+$/.test(row.id) : !Number.isSafeInteger(row.id)) throw Error('Invalid task ID')
    const title = math ? row.title[0] : row.title
    if (typeof title !== 'string') throw Error('Missing title')
    if (id === 'cuda') {
      if (row.id < 1 || row.track !== 'cuda') throw Error('Invalid CUDA task')
      return {...row, community:'infra', posts:[], href:root + '#tasks?task=' + row.id}
    }
    const href = root + (math ? '#tasks/' + row.id : '?task=' + row.id + '#tasks')
    if (math) return {community:id, id:row.id, title, field:row.group, problem:row.body[0],
      authors:row.researchers, source:row.source, status:row.status, posts:[], href}
    return {...row, community:id, posts:[], href}
  })
}

export async function currentIndex(snapshot) {
  const bySite = new Map()
  await Promise.all(Object.entries(branches).map(async ([id, root]) => {
    try {
      const response = await fetch(root + 'tasks.json', {signal:AbortSignal.timeout(3500)})
      if (response.ok) bySite.set(id, indexRows(id, await response.json()))
    } catch { /* Keep the last deployed snapshot if one site is offline. */ }
  }))
  // CUDA has its own feed but is one track inside Infra. Keep the Ascend rows.
  const tasks = snapshot.tasks.filter(t => !bySite.has(t.community === 'infra' && t.track === 'cuda' ? 'cuda' : t.community))
  for (const id of Object.keys(branches)) tasks.push(...(bySite.get(id) || []))
  return {...snapshot, tasks}
}

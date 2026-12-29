// Shared by the Infra task board and Atlas Commons MCP. Only fetch on request.
const repository = 'vogtsw/ascend-atlas'
const feed = `https://api.github.com/repos/${repository}/issues?state=open&sort=created&direction=desc&per_page=20`

export function ascendIssue(number) {
  return `https://github.com/${repository}/issues/${number}`
}

export async function listAscendTasks(getIndexedTasks) {
  let reason = 'unavailable'
  try {
    const response = await fetch(feed, {
      headers: {Accept: 'application/vnd.github+json'},
      credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
      signal: AbortSignal.timeout(6500)
    })
    if (!response.ok) {
      if (response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0') reason = 'rate_limited'
      throw Error('GitHub unavailable')
    }
    const issues = await response.json()
    const tasks = []
    for (const issue of issues) {
      const {number, title, state, pull_request} = issue
      if (pull_request || state !== 'open' || !Number.isSafeInteger(number) || number < 1) continue
      const match = /^\[Atlas:(任务|适配需求)\]\s*(.+)$/u.exec(title)
      if (!match) continue
      tasks.push({issue: number, kind: match[1], title: match[2], source: ascendIssue(number)})
      if (tasks.length === 10) break
    }
    return {repository, live: true, tasks}
  } catch {
    const indexed = await getIndexedTasks()
    const tasks = indexed.filter(task => task.ascendIssue).map(task => ({
      issue: task.ascendIssue, title: task.title, source: ascendIssue(task.ascendIssue)
    }))
    if (tasks.length) return {repository, live: false, reason, tasks}
    return {
      error: 'Unable to read Ascend Atlas issues. Use search_tasks({"community":"infra","track":"ascend"}) for indexed tasks.',
      source: `https://github.com/${repository}/issues`
    }
  }
}

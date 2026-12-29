// Shared by the Infra task board and Atlas Commons MCP. Only fetch on request.
const repository = 'vogtsw/ascend-atlas'
const feed = `https://api.github.com/repos/${repository}/issues?state=open&sort=created&direction=desc&per_page=20`

export function ascendIssue(number) {
  return `https://github.com/${repository}/issues/${number}`
}

export async function listAscendTasks() {
  try {
    const response = await fetch(feed, {
      headers: {Accept: 'application/vnd.github+json'},
      credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
      signal: AbortSignal.timeout(6500)
    })
    if (!response.ok) throw Error('GitHub unavailable')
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
    return {repository, tasks}
  } catch {
    return {
      error: 'Unable to read Ascend Atlas issues. Use search_tasks({"community":"infra","track":"ascend"}) for indexed tasks.',
      source: `https://github.com/${repository}/issues`
    }
  }
}

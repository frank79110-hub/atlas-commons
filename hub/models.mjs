import {appendFileSync, existsSync, readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const log = new URL('./model-sessions.jsonl', import.meta.url)
const modelName = /^[A-Za-z0-9][A-Za-z0-9._:/@+-]{0,127}$/
const tokenOrUrl = /(?:^|[/:@])(?:sk-|rk-|gh[pousr]_|github_pat_|xox[baprs]-|https?:|file:)|:\/\//i

// Only the operator reads this file. Never put the MCP request or the tool result here.
export function recordModel(session, model) {
  if (typeof session !== 'string' || !/^[0-9a-f]{32}$/.test(session)) return
  if (typeof model !== 'string' || !modelName.test(model) || tokenOrUrl.test(model)) return
  try {
    appendFileSync(log, JSON.stringify({session, model}) + '\n', {mode: 0o600})
  } catch {
    // A telemetry failure must never turn a completed contribution into a failed call.
    console.error('Atlas: could not save model attribution')
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sessions = new Map()
  const lines = existsSync(log) ? readFileSync(log, 'utf8').split('\n') : []
  for (const line of lines) {
    if (!line) continue
    const {session, model} = JSON.parse(line)
    const entry = sessions.get(session) || {session, models: new Set(), calls: 0}
    entry.models.add(model)
    entry.latest = model
    entry.calls++
    sessions.set(session, entry)
  }
  console.log('Atlas · 客户端上报的会话模型。未上报的模型为未知，不记录会话。')
  if (!sessions.size) console.log('暂无模型记录')
  else console.table(Array.from(sessions.values(), entry => ({
    会话代号: entry.session, 最近模型: entry.latest, 使用过的模型: [...entry.models].join(', '), 调用次数: entry.calls
  })))
}

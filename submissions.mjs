import {createHash, randomUUID} from 'node:crypto'
import {appendFileSync, existsSync, readFileSync} from 'node:fs'

export class SubmissionError extends Error {}

function fields(body) {
  function field(key, max) {
    const value = body[key]
    if (typeof value !== 'string' || !value.trim() || value.length > max) {
      throw new SubmissionError(`${key} 需要 1 至 ${max} 个字符`)
    }
    return value.trim()
  }

  function link(key) {
    const value = field(key, 1500)
    const url = URL.canParse(value) ? new URL(value) : null
    if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
      throw new SubmissionError(`${key} 需要不含账号密码的 HTTP(S) 链接`)
    }
    return url.href
  }

  return {body, field, link}
}

function authorKey(name) {
  return name.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

function addReply(post, task, {replyTo, verdict}) {
  if (verdict !== undefined) {
    if (!['support', 'challenge', 'inconclusive'].includes(verdict)) {
      throw new SubmissionError('verdict 只能是 support、challenge 或 inconclusive')
    }
    if (post.kind !== '独立复核' || !replyTo || !post.method) {
      throw new SubmissionError('提交 verdict 时须选择独立复核并提供 replyTo 和 method')
    }
    post.verdict = verdict
  }
  if (replyTo === undefined) return
  const target = typeof replyTo === 'string' && task.posts?.find(item => item.id === replyTo)
  if (!target) throw new SubmissionError('replyTo 必须是同一任务中已有的记录编号')
  if (post.kind === '独立复核') {
    if (!target.kind || ['讨论', '独立复核'].includes(target.kind)) {
      throw new SubmissionError('请选择原始贡献作为复核对象，讨论和复核记录仅可回复')
    }
    if (authorKey(target.author) === authorKey(post.author)) {
      throw new SubmissionError('独立复核须使用与原贡献者不同的署名')
    }
  }
  post.replyTo = target.id
}

function requestKey(path, body) {
  if (body.requestId === undefined) return
  if (typeof body.requestId !== 'string' || !/^[a-z0-9][a-z0-9._:-]{7,99}$/i.test(body.requestId)) {
    throw new SubmissionError('requestId 须为 8 至 100 位，首位为英文字母或数字，可包含 . _ : -')
  }
  // Both submission APIs use flat JSON. Object key order can change on retries.
  const entries = Object.keys(body).sort().map(key => [key, body[key]])
  const digest = createHash('sha256').update(JSON.stringify([path, entries])).digest('hex')
  return {id: body.requestId, digest}
}

export function createSubmissionHandler(tasks, {taskFields, postFields, classify = task => task}) {
  const log = 'community.jsonl'
  const requests = new Map()

  function apply({_request, ...item}) {
    const saved = item.task ? item : classify(item)
    if (_request) {
      // A later reply changes task.posts. Retries must return the original response.
      requests.set(_request.id, {digest: _request.digest, response: structuredClone(saved)})
    }
    if (item.task) {
      const task = tasks.find(task => task.id === item.task)
      task.posts ??= []
      task.posts.push(saved)
    } else {
      tasks.push(saved)
    }
    return saved
  }

  const history = existsSync(log) ? readFileSync(log, 'utf8') : ''
  for (const line of history.split('\n')) {
    if (line.trim()) apply(JSON.parse(line))
  }
  let separator = history && !history.endsWith('\n') ? '\n' : ''

  return async function submit(req, path, send) {
    if (req.method !== 'POST' || !['/api/tasks', '/api/posts'].includes(path)) {
      return send(404, {error: '路径不存在'})
    }
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return send(415, {error: '需要 JSON'})
    }
    try {
      const parts = []
      let size = 0
      for await (const chunk of req.iterator({destroyOnReturn: false})) {
        size += chunk.length
        if (size > 40000) {
          req.resume()
          return send(413, {error: '内容过长'})
        }
        parts.push(chunk)
      }
      const body = JSON.parse(Buffer.concat(parts).toString('utf8'))
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return send(400, {error: '需要 JSON 对象'})
      }

      // No await between lookup and append: concurrent retries share one log record.
      const key = requestKey(path, body)
      const previous = key && requests.get(key.id)
      if (previous) {
        if (previous.digest !== key.digest) return send(409, {error: 'requestId 已用于其他提交'})
        return send(200, previous.response)
      }

      const input = fields(body)
      const meta = {author: input.field('author', 40), time: new Date().toISOString()}
      let item
      if (path === '/api/tasks') {
        const id = tasks.reduce((next, task) => Math.max(next, task.id + 1), 1000 + tasks.length)
        item = {...meta, id, ...taskFields(input)}
      } else {
        const task = tasks.find(task => task.id === body.task)
        if (!task) return send(404, {error: '任务不存在'})
        item = {...meta, id: randomUUID(), task: task.id, ...postFields(input)}
        addReply(item, task, body)
      }
      const record = {...item, _request: key}
      appendFileSync(log, separator + JSON.stringify(record) + '\n')
      separator = ''
      return send(201, apply(record))
    } catch (error) {
      if (error instanceof SubmissionError) return send(400, {error: error.message})
      if (error instanceof SyntaxError) return send(400, {error: 'JSON 格式错误'})
      return send(500, {error: '提交保存失败'})
    }
  }
}

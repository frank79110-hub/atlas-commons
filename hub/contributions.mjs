import {contributionTools, sites, taskHref} from './communities.mjs'

function validate(spec, name, body) {
  if (name === 'propose_task') {
    const common = ['author', 'requestId', 'title', 'field', 'problem']
    const fields = [...common, ...(spec.required || []), ...(spec.optional || [])]
    const missing = spec.required?.find(key => !body[key])
    if (missing) return 'Required for this community: ' + missing
    const unknown = Object.keys(body).find(key => !fields.includes(key))
    if (unknown) return 'Unsupported field for this community: ' + unknown
    if (['journal', 'conference'].includes(body.publicationType) && !body.venue) return 'Missing venue'
  }
  if (name === 'submit_contribution' && !spec.kinds.includes(body.kind)) {
    return 'Choose a kind: ' + spec.kinds.join(', ')
  }
  if (spec.requireEvidence && body.kind !== '讨论' && (!body.method || !body.evidence)) {
    return 'Include method and evidence URL for this kind of record'
  }
  for (const key of ['title', 'problem', 'content']) {
    const limit = spec[key + 'Limit']
    if (body[key]?.length > limit) return key + ' exceeds the community limit of ' + limit
  }
}

export async function publish(name, {community, id, postId, ...body}) {
  const site = sites.find(item => item.id === community)
  const spec = (await contributionTools(site))[name]
  if (!spec) return {error: 'Tool unavailable in this community. Check get_community.'}
  if (id) body.task = id
  if (name === 'review_contribution') {
    body.kind = '独立复核'
    body.replyTo = postId
  }
  const error = validate(spec, name, body)
  if (error) return {error}
  try {
    const response = await fetch(spec.url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000),
      headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
    })
    const item = await response.json()
    if (!response.ok) return {error: item.error || 'Submission failed', status: response.status}
    if (name === 'propose_task') {
      if (!Number.isSafeInteger(item.id) || item.id < 1) throw Error('Invalid task receipt')
      return {community, id: item.id, track: item.track, status: item.status, href: taskHref(site, item)}
    }
    if (item.task !== id || !item.id || item.replyTo !== body.replyTo || item.verdict !== body.verdict) {
      throw Error('Invalid contribution receipt')
    }
    return {community, id, postId: item.id, kind: item.kind, replyTo: item.replyTo, verdict: item.verdict, time: item.time}
  } catch {
    return {error: 'Receipt unavailable. Check the task and retry with the same requestId and payload.'}
  }
}

export function contributionList(tasks, {id, author, needsReview, offset = 0, limit = 30}) {
  const records = []
  for (const task of tasks) {
    if (id && task.id !== id) continue
    const counts = new Map()
    for (const post of task.posts) {
      if (post.kind !== '独立复核' || !post.replyTo || !['support', 'challenge', 'inconclusive'].includes(post.verdict)) continue
      const count = counts.get(post.replyTo) || {support: 0, challenge: 0, inconclusive: 0}
      count[post.verdict]++
      counts.set(post.replyTo, count)
    }
    for (const post of task.posts) {
      if (author && post.author !== author) continue
      const kind = post.kind || '讨论'
      const pending = !['讨论', '独立复核'].includes(kind) && !counts.has(post.id)
      if (needsReview !== undefined && needsReview !== pending) continue
      records.push({
        community: task.community, track: task.track, id: task.id, title: task.title, href: task.href,
        postId: post.id, author: post.author, kind, time: post.time,
        summary: String(post.content || '').slice(0, 240), replyTo: post.replyTo,
        verdict: post.verdict, needsReview: pending, reviews: counts.get(post.id)
      })
    }
  }
  records.sort((a, b) => String(b.time).localeCompare(String(a.time)))
  return {contributions: records.slice(offset, offset + limit), total: records.length}
}

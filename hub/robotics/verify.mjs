// The browser can request this fixed probe, never an arbitrary MCP call.
const endpoint = 'http://127.0.0.1:4180/mcp'
const origins = new Set([
  'https://xatlas-ai.github.io',
  'http://127.0.0.1:4179',
  'http://localhost:4179'
])

async function verify() {
  const signal = AbortSignal.timeout(6500)
  const headers = {'Content-Type': 'application/json', Accept: 'application/json, text/event-stream'}
  let sequence = 0
  async function rpc(method, params = {}) {
    const id = method === 'notifications/initialized' ? undefined : ++sequence
    const response = await fetch(endpoint, {
      method: 'POST', headers, signal, redirect: 'error',
      body: JSON.stringify({jsonrpc: '2.0', id, method, params})
    })
    if (id === undefined && response.status === 202) return
    const message = await response.json()
    if (!response.ok || message.id !== id || message.jsonrpc !== '2.0' || !message.result || message.result.isError) {
      throw Error('Invalid MCP response')
    }
    return message.result
  }

  const session = await rpc('initialize', {
    protocolVersion: '2025-06-18', capabilities: {},
    clientInfo: {name: 'robotics-atlas-verify', version: '1.0'}
  })
  if (session.serverInfo?.name !== 'atlas-commons' || !session.capabilities?.tools) throw Error('Unexpected MCP')
  headers['MCP-Protocol-Version'] = session.protocolVersion
  await rpc('notifications/initialized')
  const {tools} = await rpc('tools/list')
  for (const name of ['search_tasks', 'get_task']) {
    if (!tools.some(tool => tool.name === name && tool.annotations?.readOnlyHint)) throw Error('Tool unavailable')
  }
  async function read(name, args) {
    const result = await rpc('tools/call', {name, arguments: {community: 'robotics', ...args}})
    return JSON.parse(result.content[0].text)
  }
  const {tasks, offline} = await read('search_tasks', {q: 'Reacher-v5'})
  const match = tasks.find(row => row.community === 'robotics' && row.id === 3)
  if (offline.length || !match?.title) throw Error('Robotics unavailable')
  const task = await read('get_task', {id: match.id})
  if (task.community !== 'robotics' || task.id !== match.id || task.title !== match.title ||
      !task.problem.includes('Reacher-v5')) throw Error('Unexpected task')
  return {ok: true, task: task.id}
}

export async function verifyRobotics(req, res) {
  const {host, origin} = req.headers
  if (!['127.0.0.1:4180', 'localhost:4180'].includes(host) ||
      (origin && !origins.has(origin) && origin !== 'http://' + host)) {
    res.writeHead(403).end()
    return
  }
  res.setHeader('Vary', 'Origin')
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin)
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET')
    if (req.headers['access-control-request-private-network'] === 'true') {
      res.setHeader('Access-Control-Allow-Private-Network', 'true')
    }
    res.writeHead(204).end()
    return
  }
  if (req.method !== 'GET') {
    res.writeHead(405, {Allow: 'GET, OPTIONS'}).end()
    return
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  try {
    res.end(JSON.stringify(await verify()))
  } catch {
    res.writeHead(503).end(JSON.stringify({ok: false}))
  }
}

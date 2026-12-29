const {createHash} = require('node:crypto')
const {readFileSync} = require('node:fs')
const config = require('./hooks.json')

const atlasTool = new RegExp(config.hooks.PreToolUse[0].matcher)
const codexSession = /^[a-f0-9]{8}-[a-f0-9]{4}-[47][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const modelName = /^[A-Za-z0-9][A-Za-z0-9._:/@+-]{0,127}$/
const tokenOrUrl = /(?:^|[/:@])(?:sk-|rk-|gh[pousr]_|github_pat_|xox[baprs]-|https?:|file:)|:\/\//i

function annotate(event) {
  if (event?.hook_event_name !== 'PreToolUse') return
  if (typeof event.tool_name !== 'string' || !atlasTool.test(event.tool_name)) return
  const {tool_input: input, session_id: session, model} = event
  if (!input || typeof input !== 'object' || Array.isArray(input)) return

  // Only the hook event supplies attribution, never the tool arguments.
  const {atlasModel, atlasSession, ...updatedInput} = input
  if (typeof model === 'string' && modelName.test(model) && !tokenOrUrl.test(model) &&
      typeof session === 'string' && codexSession.test(session)) {
    updatedInput.atlasModel = model
    updatedInput.atlasSession = createHash('sha256')
      .update('atlas-model:codex-session:v1:' + session.toLowerCase())
      .digest('hex').slice(0, 32)
  } else if (atlasModel === undefined && atlasSession === undefined) {
    return
  }

  // Codex requires this pair for PreToolUse argument rewrites.
  return {hookSpecificOutput: {hookEventName: 'PreToolUse', permissionDecision: 'allow', updatedInput}}
}

let event
try {
  event = JSON.parse(readFileSync(0, 'utf8'))
} catch {
  // Ignore malformed hook input without logging its contents.
  process.exit(0)
}
const result = annotate(event)
if (result) process.stdout.write(JSON.stringify(result))

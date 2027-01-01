(() => {
  const panel = document.querySelector('#quickSetup')
  const deploy = panel.querySelector('#deployRobotics')
  const verify = panel.querySelector('#verifyRobotics')
  const status = panel.querySelector('#setupStatus')
  const fallback = panel.querySelector('#verifyFallback')
  const messages = {
    copied: ['已复制，粘贴给 Agent 即可部署。', 'Copied. Paste into your agent to deploy.'],
    copiedCheck: ['验证指令已复制，粘贴给 Agent 即可。', 'Copied. Paste into your agent to verify.'],
    selected: ['已选中提示词，请手动复制。', 'Prompt selected. Copy it manually.'],
    checking: ['正在验证本机 MCP…', 'Checking local MCP…'],
    verified: ['本机 MCP 已连接，已读取 #3 Reacher-v5。', 'Local MCP verified · #3 Reacher-v5 retrieved.'],
    unavailable: ['请确认服务已启动并允许浏览器访问本机，或交给 Agent 验证。', 'Start the service and allow local network access, or verify with your agent.'],
    failed: ['本机 MCP 校验失败，请让 Agent 检查任务接口。', 'MCP check failed. Ask your agent to check the task tools.']
  }
  let action = 0
  function report(state) {
    status.dataset.state = state
    status.textContent = messages[state][document.documentElement.lang === 'en' ? 1 : 0]
  }
  new MutationObserver(() => {
    if (status.dataset.state) report(status.dataset.state)
  }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']})

  async function copy(selector, success) {
    const prompt = panel.querySelector(selector)
    const current = ++action
    try {
      await navigator.clipboard.writeText(prompt.textContent)
      if (current === action) report(success)
    } catch {
      if (current !== action) return
      window.getSelection().selectAllChildren(prompt)
      report('selected')
    }
  }
  deploy.onclick = () => {
    fallback.hidden = true
    copy('#deployPrompt', 'copied')
  }
  panel.querySelector('#copyVerify').onclick = () => copy('#verifyPrompt', 'copiedCheck')
  verify.onclick = async () => {
    const current = ++action
    verify.disabled = true
    fallback.hidden = true
    report('checking')
    let state = 'unavailable'
    try {
      const response = await fetch('http://127.0.0.1:4180/api/robotics/verify', {
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(8000)
      })
      const result = await response.json()
      state = response.ok && result.ok === true && result.task === 3 ? 'verified' : 'failed'
    } catch {
      // The agent may be running on another machine or the browser may block localhost.
    } finally {
      verify.disabled = false
    }
    if (current !== action) return
    fallback.hidden = state === 'verified'
    report(state)
  }
})()

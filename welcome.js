(() => {
  const root = document.querySelector('#welcome')
  const find = selector => root.querySelector(selector)
  const all = selector => root.querySelectorAll(selector)
  const {community, repo} = document.documentElement.dataset
  const site = JSON.parse(document.querySelector('#site-content').textContent)
  const scope = Object.fromEntries(new URLSearchParams(site.query))
  const searchScope = community === 'math' ? {collection: 'all'} : {}
  const choices = find('#connectChoices')
  const code = find('#connectText')
  const copyLabel = find('#connectCopy span')
  const query = find('#labQuery')
  const output = find('#labOutput')
  const labScopes = find('#labScopes')
  let lab = labScopes ? 'issues' : 'tasks'
  const mcp = 'http://127.0.0.1:4180/mcp'
  const labels = new Map([...all('[data-en]')].map(node => [node, [node.textContent, node.dataset.en]]))
  labels.set(find('#localLab h2'), site.labTitle)
  labels.set(find('.labHint'), site.labHint)
  for (const button of all('[data-scope]')) {
    button.onclick = () => {
      if (lab === button.dataset.scope) return
      lab = button.dataset.scope
      pendingSearch?.abort()
      output.replaceChildren()
      renderLab()
    }
  }
  if (repo) find('[data-method="api"]').hidden = true
  let language = 'zh'
  const quick = find('#quickSetup')
  let mode = quick ? 'quick' : 'agent'
  let method = 'mcp'
  let resetLabel
  let pendingSearch
  const selected = {mcp: 0, api: 0, prompt: 0}

  function text(zh, en) {
    return language === 'zh' ? zh : en
  }

  function renderLab() {
    const catalog = site.labCatalogs?.[lab] || site
    if (labScopes) {
      find('#localLab h2').hidden = true
      find('.labHint').hidden = true
      for (const button of all('[data-scope]')) button.setAttribute('aria-pressed', button.dataset.scope === lab)
    }
    query.placeholder = text(...catalog.placeholder)
    query.setAttribute('aria-label', query.placeholder)
    find('.labChoices').replaceChildren(...catalog.examples.map(({q, label}) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.example = q
      button.textContent = label ? text(...label) : q
      button.onclick = () => {
        query.value = q
        search()
      }
      return button
    }))
  }

  function taskApi(params) {
    const url = new URL('./api/tasks', location.href)
    url.search = new URLSearchParams({...scope, ...params})
    return url.href
  }

  function instructions(track, example) {
    if (example) return text(`请通过 Atlas MCP 调用 ${example}。`, `Call ${example} via Atlas MCP.`)
    const filter = track ? {track} : {}
    if (repo) {
      const call = `search_tasks(${JSON.stringify({community, ...filter})})`
      return text(`通过 Atlas MCP 调用 ${call} 和 get_task。`, `Use ${call} and get_task via Atlas MCP.`)
    }
    const url = taskApi({...searchScope, ...filter})
    return text(`请读取 ${url}`, `Read ${url}`)
  }

  function options() {
    const cliHint = text('启动社区总站后，在终端执行命令并重新打开客户端。', 'Start Atlas Commons, run the command in a terminal, then reopen your client.')
    const apiHint = text(`在运行 ${site.name} 的电脑上执行查询，返回 JSON 数据。`, `Run locally on the ${site.name} host to retrieve JSON.`)
    const promptHint = text('复制给能访问本机服务的 Agent。', 'Copy this prompt to an agent with access to this local server.')
    const command = text('复制命令', 'Copy command')
    const prompt = text('复制指令', 'Copy prompt')
    const clients = [
      {name: 'Codex', value: `codex mcp add atlas --url ${mcp}`, help: cliHint, copy: command},
      {name: 'Claude Code', value: `claude mcp add --transport http atlas ${mcp}`, help: cliHint, copy: command},
      {
        name: 'Cursor',
        value: JSON.stringify({mcpServers: {atlas: {url: mcp}}}, null, 2),
        help: text('启动社区总站，将此配置合并到 .cursor/mcp.json。', 'Start Atlas Commons and merge this configuration into .cursor/mcp.json.'),
        copy: text('复制配置', 'Copy config')
      }
    ]
    if (repo) {
      clients.unshift({
        name: text('本地启动', 'Start locally'),
        value: `git clone https://github.com/${repo}.git\nnode ${repo.split('/')[1]}/hub/server.mjs`,
        help: text('使用 Git 和 Node.js 22+ 启动总站，再另开终端配置客户端。', 'Start Atlas Commons with Git and Node.js 22+, then configure your client in another terminal.'),
        copy: command
      })
    }
    return {
      mcp: clients,
      api: site.api.map(({label, params}) => ({
        name: text(...label),
        value: `curl "${taskApi(params)}"`,
        help: apiHint,
        copy: command
      })),
      prompt: site.prompts.map(({label, task, track, call}) => ({
        name: text(...label),
        value: instructions(track, call) + '\n' + text(...task),
        help: promptHint,
        copy: prompt
      }))
    }[method]
  }

  function fitCode() {
    if (!code.clientWidth) return
    code.style.height = 'auto'
    code.style.height = code.scrollHeight + 'px'
  }

  function selectOption(item, index) {
    selected[method] = index
    all('#connectChoices button').forEach((button, i) => button.setAttribute('aria-pressed', i === index))
    find('#connectHelp').textContent = item.help
    code.value = item.value
    code.setAttribute('aria-label', item.name)
    clearTimeout(resetLabel)
    copyLabel.textContent = item.copy
    fitCode()
  }

  function render() {
    root.lang = text('zh-CN', 'en')
    if (quick) {
      document.documentElement.lang = root.lang
      quick.hidden = mode !== 'quick'
      const manualMethods = !repo && mode === 'agent'
      find('.agentMethods').hidden = !manualMethods
      find('#modeTitle').hidden = manualMethods
      find('#modeTitle').textContent = mode === 'prompt'
        ? text('让 Agent 查询', 'Ask your agent')
        : text('配置 MCP 客户端', 'Configure your MCP client')
    }
    for (const [node, label] of labels) node.textContent = text(...label)
    for (const button of all('[data-lang]')) button.setAttribute('aria-pressed', button.dataset.lang === language)
    for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', button.dataset.mode === mode)
    for (const button of all('[data-method]')) button.setAttribute('aria-pressed', button.dataset.method === method)
    find('#localLab').hidden = mode !== 'lab'
    find('#connectSetup').hidden = mode !== 'agent' && mode !== 'prompt'
    if (mode === 'lab') renderLab()
    if (find('#connectSetup').hidden) return
    const items = options()
    choices.replaceChildren(...items.map((item, i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = item.name
      button.onclick = () => selectOption(item, i)
      return button
    }))
    selectOption(items[selected[method]], selected[method])
  }

  for (const button of all('[data-lang]')) {
    button.onclick = () => {
      language = button.dataset.lang
      render()
      if (mode === 'lab' && output.childNodes.length) search()
    }
  }
  for (const button of all('[data-mode]')) {
    button.onclick = () => {
      mode = button.dataset.mode
      if (mode === 'prompt') method = 'prompt'
      else if (quick && method === 'prompt') method = 'mcp'
      render()
    }
  }
  for (const button of all('[data-method]')) {
    button.onclick = () => {
      method = button.dataset.method
      render()
    }
  }

  find('#connectCopy').onclick = async () => {
    const value = code.value
    try {
      await navigator.clipboard.writeText(value)
      if (value !== code.value) return
      copyLabel.textContent = text('已复制', 'Copied')
    } catch {
      code.focus()
      code.select()
      copyLabel.textContent = text('已选中，请复制', 'Copy selection')
    }
    clearTimeout(resetLabel)
    resetLabel = setTimeout(() => {
      copyLabel.textContent = options()[selected[method]].copy
    }, 1800)
  }

  async function search() {
    pendingSearch?.abort()
    if (lab !== 'tasks') {
      const term = query.value.trim()
      const searchParams = term ? '?' + new URLSearchParams({q: term}) : ''
      location.assign(labScopes.dataset.directory + '#' + lab + searchParams)
      return
    }
    const controller = new AbortController()
    pendingSearch = controller
    output.textContent = text('查询中…', 'Searching…')
    try {
      const keyword = query.value.trim().toLowerCase()
      const byTrack = community === 'infra' && !site.track && ['ascend', 'cuda'].includes(keyword)
      const params = byTrack ? {track: keyword} : {...searchScope, q: keyword}
      let tasks = site.publishedTasks
      if (!tasks) {
        const feed = repo ? './tasks.json' : taskApi(params)
        const response = site.destination
          ? await fetch(site.destination+'tasks.json', {signal:controller.signal})
              .then(r => r.ok ? r : Promise.reject())
              .catch(() => fetch(feed,{signal:controller.signal}))
          : await fetch(feed,{signal:controller.signal})
        if (!response.ok) throw Error()
        tasks = await response.json()
        if (controller.signal.aborted) return
      }
      if (repo) {
        tasks = tasks.filter(t => {
          if (byTrack) return t.track === keyword
          return [t.id, t.title, t.problem, t.field, t.tag, t.authors, t.paper, t.arxiv, t.formula, t.track, t.discipline, t.source]
            .join(' ').toLowerCase().includes(keyword)
        })
      }
      output.replaceChildren(...tasks.map(task => {
        const link = document.createElement('a')
        const target = new URLSearchParams({...scope, task: task.id})
        link.href = site.destination ? site.destination + '?' + target + '#tasks' : task.href || '?' + target + (task.collection === 'millennium' ? '#millennium' : '#tasks')
        link.textContent = task.title + ' · ' + task.field + ' →'
        return link
      }))
      if (!tasks.length) output.textContent = text('没有匹配结果，请换个关键词。', 'No matches. Try another keyword.')
    } catch {
      if (!controller.signal.aborted) output.textContent = text('任务读取失败，请稍后重试。', 'Unable to load tasks. Please retry.')
    }
  }

  find('#labForm').onsubmit = event => {
    event.preventDefault()
    search()
  }
  render()
  new ResizeObserver(fitCode).observe(code.parentElement)
})()

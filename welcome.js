(() => {
  const root = document.querySelector('#welcome')
  const find = selector => root.querySelector(selector)
  const all = selector => root.querySelectorAll(selector)
  const labels = new Map([...all('[data-en]')].map(node => [node, node.textContent]))
  const choices = find('#connectChoices')
  const code = find('#connectText')
  const copyLabel = find('#connectCopy span')
  const query = find('#labQuery')
  const output = find('#labOutput')
  const repo = document.documentElement.dataset.repo
  const endpoint = new URL('./api/tasks', location.href).href
  const mcp = 'http://127.0.0.1:4180/mcp'
  if (repo) find('[data-method="api"]').hidden = true
  let language = 'zh'
  let mode = 'agent'
  let method = 'mcp'
  let resetLabel
  let pendingSearch
  const selected = {mcp: 0, api: 0, prompt: 0}

  function text(zh, en) {
    return language === 'zh' ? zh : en
  }

  function options() {
    const cliHint = text('启动社区总站后，在终端执行命令并重新打开客户端。', 'Start Atlas Commons, run the command in a terminal, then reopen your client.')
    const apiHint = text('在运行 Math Atlas 的电脑上执行查询，返回 JSON 数据。', 'Run locally on the Math Atlas host to retrieve JSON.')
    const promptHint = text('复制给能访问本机服务的 Agent。', 'Copy this prompt to an agent with access to this local server.')
    const command = text('复制命令', 'Copy command')
    const prompt = text('复制指令', 'Copy prompt')
    const api = [
      [text('论文问题', 'Papers'), endpoint],
      [text('千禧年难题', 'Millennium'), endpoint + '?collection=millennium'],
      [text('按作者搜索', 'By author'), endpoint + '?q=Tao']
    ]
    const instructions = repo
      ? text('通过 Atlas MCP 调用 search_tasks({"community":"math"}) 和 get_task。', 'Use search_tasks({"community":"math"}) and get_task via Atlas MCP.')
      : text(`请读取 ${endpoint}?collection=all`, `Read ${endpoint}?collection=all`)
    const examples = [
      [text('查找问题', 'Find problems'), text('列出陶哲轩参与撰写的论文中的开放问题，标出题目、出处和页码。', 'Find open problems from papers by Terence Tao. Give each title, source and page.')],
      [text('梳理进展', 'Review progress'), text('查找考拉兹猜想，对比论文所证结论和完整猜想，列出仍需证明的部分。', 'Find the Collatz conjecture and compare the paper’s results with the full conjecture. Identify the remaining gaps.')],
      [text('查询讨论', 'Read discussions'), text('查找黎曼猜想，汇总社区讨论，并将讨论中的思路与官方题面分开列出。', 'Find the Riemann hypothesis and summarize the community discussion separately from the official statement.')]
    ]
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
      api: api.map(([name, url]) => ({name, value: `curl "${url}"`, help: apiHint, copy: command})),
      prompt: examples.map(([name, task]) => ({
        name,
        value: instructions + '\n' + task,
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
    for (const [node, zh] of labels) node.textContent = text(zh, node.dataset.en)
    for (const button of all('[data-lang]')) button.setAttribute('aria-pressed', button.dataset.lang === language)
    for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', button.dataset.mode === mode)
    for (const button of all('[data-method]')) button.setAttribute('aria-pressed', button.dataset.method === method)
    find('#localLab').hidden = mode !== 'lab'
    find('#connectSetup').hidden = mode !== 'agent'
    query.placeholder = text('搜索问题、作者或 arXiv 编号', 'Search by problem, author or arXiv ID')
    if (mode === 'lab') return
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
    const controller = new AbortController()
    pendingSearch = controller
    output.textContent = text('查询中…', 'Searching…')
    try {
      const keyword = query.value.trim().toLowerCase()
      const params = new URLSearchParams({collection: 'all', q: keyword})
      const response = await fetch(repo ? './tasks.json' : endpoint + '?' + params, {signal: controller.signal})
      if (!response.ok) throw Error()
      const rows = await response.json()
      if (controller.signal.aborted) return
      const tasks = repo ? rows.filter(t =>
        [t.title, t.problem, t.field, t.tag, t.authors, t.paper, t.arxiv, t.formula].join(' ').toLowerCase().includes(keyword)
      ) : rows
      output.replaceChildren(...tasks.map(task => {
        const link = document.createElement('a')
        link.href = '?task=' + encodeURIComponent(task.id)
        link.textContent = task.title + ' · ' + task.field + ' →'
        return link
      }))
      if (!tasks.length) output.textContent = text('没有匹配的问题，请换个关键词。', 'No matches. Try another keyword.')
    } catch {
      if (!controller.signal.aborted) output.textContent = text('任务读取失败，请稍后重试。', 'Unable to load tasks. Please retry.')
    }
  }

  find('#labForm').onsubmit = event => {
    event.preventDefault()
    search()
  }
  for (const button of all('[data-example]')) {
    button.onclick = event => {
      event.preventDefault()
      query.value = button.dataset.example
      search()
    }
  }
  render()
  new ResizeObserver(fitCode).observe(code.parentElement)
})()

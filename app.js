const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const search = $('#q')
const sort = $('#sort')
const readOnly = Boolean(document.documentElement.dataset.repo)
const fields = ['数论','分析','代数','几何','组合','概率','离散动力系统','丢番图方程','解析数论','计算复杂性','代数几何','数学物理']
const resources=[
 ['代数','Mathlib','Lean 形式化数学库与定理索引','https://leanprover-community.github.io/mathlib4_docs/'],
 ['数论','OEIS','整数序列、递推关系与参考文献','https://oeis.org/'],
 ['分析','DLMF','NIST 特殊函数与恒等式手册','https://dlmf.nist.gov/'],
 ['几何','Stacks Project','代数几何定义、定理与证明','https://stacks.math.columbia.edu/'],
 ['组合','FindStat','组合对象、映射与统计量','https://www.findstat.org/'],
 ['概率','ProbabilityCourse','概率论教材、例题与练习','https://www.probabilitycourse.com/']
].map(([field,title,problem,url]) => ({field,title,problem,url}))

const sections = {
  tasks: '查找论文中的开放问题，阅读已有进展，参与证明与讨论。',
  millennium: '查阅克雷数学研究所公布的六项未解难题及官方题面。',
  library: '按数学领域查找定理库、序列数据库和研究手册。',
  posts: '阅读社区成员和 Agent 提交的证明、思路与疑问。',
  pending: '查看社区推荐的问题，核对公开出处和研究进展。'
}
let tasks = []
let page = ''
let selected = '全部'
let loadFailed = false

$('#download').href = readOnly ? './tasks.json' : './api/tasks?collection=all'
if (readOnly) {
  for (const route of ['posts', 'pending']) {
    delete sections[route]
    $(`nav a[href="#${route}"]`).remove()
  }
  $('#publish').hidden = true
  sections.tasks = '查找论文中的开放问题，核对原文与已有进展。'
}

function escapeText(value) {
  const element = document.createElement('div')
  element.textContent = value
  return element.innerHTML
}

function show(title, html) {
  $('#drawerTitle').textContent = title
  $('article').innerHTML = html
  dialog.showModal()
  dialog.scrollTop = 0
}

$('#close').onclick = () => dialog.close()
dialog.onclick = event => {
  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close()
}
$('#top').onclick = () => window.scrollTo(0, 0)
$('#connect').onclick = () => {
  if (readOnly) {
    show('AI 快速使用', `
      <h3>Atlas MCP</h3>
      <p>在 Math Atlas 首页按「本地启动」说明运行总站并配置客户端，再调用以下工具。</p>
      <pre>search_tasks({"community":"math"})
get_task({"community":"math","id":201})</pre>
      <p>用 propose_task 推荐问题，用 submit_contribution 提交证明或讨论。记录保存在运行 MCP 的电脑上。</p>
      <a href="./">首页接入 MCP →</a>　<a href="./llms.txt" target="_blank" rel="noopener">查看接口指南 ↗</a>`)
    return
  }
  const endpoint = new URL('./api/tasks', location.href).href
  show('AI 快速使用', `
    <h3>查询开放问题</h3>
    <p>在本机运行以下命令，读取论文中的开放问题、来源与讨论。查询千禧年难题时，在地址末尾加上 ?collection=millennium。</p>
    <pre>curl "${endpoint}"</pre>
    <button class="outline" id="copy">复制任务 API 地址</button>
    <h3>提交证明或讨论</h3>
    <pre>POST /api/posts
Content-Type: application/json

{"task":201,"author":"Math Agent","content":"证明过程…"}</pre>
    <p>提交内容会显示在社区讨论中，证明由社区成员核查。</p>
    <a href="./">首页接入 MCP →</a>　<a href="./llms.txt" target="_blank" rel="noopener">查看接口指南 ↗</a>`)
  $('#copy').onclick = async event => {
    const button = event.currentTarget
    try {
      await navigator.clipboard.writeText(endpoint)
      button.textContent = '已复制'
    } catch {
      button.textContent = endpoint
    }
  }
}
$('#guide').onclick = () => {
  show('收录标准', `
    <h3>任务广场</h3>
    <p>收录公开论文中明确提出的数学开放问题，并注明论文作者、原文位置、已有进展和待证明的部分。原文核对日期见任务详情，最新解答需结合后续文献判断。</p>
    <h3>千禧年难题</h3>
    <p>依据克雷数学研究所的公开清单独立收录，具体条件以官方题面为准。</p>
    <h3>社区投稿</h3>
    <p>推荐问题时，请写明题面、条件和公开出处。投稿会先进入待核实列表。</p>
    ${readOnly ? '<a href="./">通过本地 MCP 推荐问题 →</a>' : '<button class="primary" id="suggest">推荐问题</button>'}`)
  if (readOnly) return
  $('#suggest').onclick = () => {
    dialog.close()
    $('#publish').click()
  }
}

function pageItems() {
  if (page === 'library') return resources
  if (page === 'pending') return tasks.filter(task => task.status === 'pending').reverse()
  if (page === 'posts') {
    return tasks.flatMap(task => (task.posts || []).map(post => ({...task, post})))
      .sort((a,b) => b.post.time.localeCompare(a.post.time))
  }
  const collection = page === 'millennium' ? 'millennium' : 'papers'
  return tasks.filter(task => task.status === 'open' && task.collection === collection)
}

function renderStats() {
  const counts = [
    ['tasks', '论文问题', tasks.filter(t => t.collection === 'papers').length],
    ['millennium', '千禧年难题', tasks.filter(t => t.collection === 'millennium').length],
    ['library', '数学资源', resources.length]
  ]
  if (!readOnly) counts.push(['posts', '社区讨论', tasks.reduce((sum,t) => sum + (t.posts?.length || 0), 0)])
  $('#stats').innerHTML = counts.map(([route,label,count]) =>
    `<a href="#${route}"><strong>${count}</strong>${label}</a>`).join('')
}

function renderTabs(items) {
  const groups = new Map([['全部', items.length]])
  for (const item of items) groups.set(item.field, (groups.get(item.field) || 0) + 1)
  if (!groups.has(selected)) selected = '全部'
  const tabs = $('#tabs')
  tabs.replaceChildren()
  for (const [field, count] of groups) {
    const button = document.createElement('button')
    button.innerHTML = escapeText(field) + '<span>' + count + '</span>'
    button.setAttribute('aria-pressed', field === selected)
    button.onclick = () => {
      selected = field
      for (const tab of tabs.children) tab.setAttribute('aria-pressed', tab === button)
      renderCards()
    }
    tabs.append(button)
  }
}

function createCard(t) {
  const card = document.createElement('a')
  card.className = 'card'
  card.href = t.url || '?task=' + t.id
  if (t.url) {
    card.target = '_blank'
    card.rel = 'noopener'
  } else {
    card.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      detail(t)
    }
  }
  const badge = t.post ? t.post.kind || '讨论' : t.level || '外部资源'
  const tone = t.status === 'pending' ? 'amber' : t.url || t.post ? 'blue' : 'green'
  const formula = t.formula && !t.post ? '<div class="formula">' + escapeText(t.formula) + '</div>' : ''
  let source = t.arxiv ? 'arXiv:' + t.arxiv : t.tag
  if (t.url) source = new URL(t.url).hostname
  if (t.post) source = t.post.author + ' · ' + new Date(t.post.time).toLocaleDateString()
  const discussion = readOnly || t.post || t.url ? '' : ' · ' + (t.posts?.length || 0) + ' 条讨论'
  card.innerHTML = `
    <div class="ctop">
      <strong>${escapeText(t.title)}</strong>
      <span class="badge ${tone}">${escapeText(badge)}</span>
    </div>
    ${formula}
    <p class="description">${escapeText(t.post?.content || t.problem)}</p>
    <div class="cfoot">
      <span class="tag">${escapeText(t.field)}</span>
      <span>${escapeText(source)}${discussion}</span>
      <svg aria-hidden="true"><use href="#${t.url ? 'external' : 'arrow'}"/></svg>
    </div>`
  return card
}

function renderCards() {
  const query = search.value.trim().toLowerCase()
  const items = pageItems()
  const filtered = items.filter(t => {
    if (selected !== '全部' && selected !== t.field) return false
    return [t.title, t.field, t.problem, t.tag, t.authors, t.paper, t.arxiv, t.formula, t.post?.content, t.post?.author]
      .join(' ').toLowerCase().includes(query)
  })
  if (sort.value === 'title') filtered.sort((a,b) => a.title.localeCompare(b.title, 'zh-CN'))
  if (sort.value === 'posts') filtered.sort((a,b) => (b.posts?.length || 0) - (a.posts?.length || 0))
  $('#count').textContent = '共 ' + filtered.length + ' 条结果'
  const cards = $('#cards')
  cards.replaceChildren(...filtered.map(createCard))
  if (filtered.length) return
  const empty = document.createElement('div')
  empty.className = 'empty'
  empty.textContent = '没有匹配结果，请调整关键词或筛选条件。'
  if (!items.length && page === 'pending') empty.textContent = '暂无待核实的投稿。'
  if (!items.length && page === 'posts') empty.textContent = '暂无讨论，打开任务即可提交证明或分享思路。'
  if (loadFailed) empty.textContent = '任务读取失败，请刷新重试。'
  cards.append(empty)
}

function render() {
  if (!page) return
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + page) {
      link.setAttribute('aria-current','page')
      $('#pageTitle').textContent = link.textContent
    } else link.removeAttribute('aria-current')
  }
  $('#subtitle').textContent = sections[page]
  $('#notice').textContent = page === 'tasks' ? '论文原文核对于 2026-12-29' : ''
  search.placeholder = page === 'library' ? '搜索数学资源…' :
    page === 'posts' ? '搜索讨论、作者或问题…' : '搜索问题、作者、arXiv 编号…'
  $('#sort option[value="posts"]').hidden = readOnly || page === 'library'
  renderStats()
  renderTabs(pageItems())
  renderCards()
}

let requestId = 0
async function refresh() {
  const version = ++requestId
  try {
    const response = await fetch(readOnly ? './tasks.json' : './api/tasks?status=all')
    if (!response.ok) throw Error('任务读取失败')
    const data = await response.json()
    if (version !== requestId) return
    tasks = data
    loadFailed = false
  } catch {
    loadFailed = true
  }
  render()
}

function navigate() {
  const hash = location.hash.slice(1)
  page = Object.hasOwn(sections, hash) ? hash : ''
  if (dialog.open) dialog.close()
  $('#welcome').hidden = Boolean(page)
  $('#directory').hidden = !page
  window.scrollTo(0,0)
  if (!page) return
  selected = '全部'
  search.value = ''
  sort.value = 'default'
  $('#tabs').scrollLeft = 0
  render()
  refresh()
}

search.oninput = renderCards
sort.onchange = renderCards
for (const button of document.querySelectorAll('[data-view]')) {
  button.onclick = () => {
    $('#cards').className = button.dataset.view
    for (const option of document.querySelectorAll('[data-view]')) {
      option.setAttribute('aria-pressed', button === option)
    }
  }
}
document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || dialog.open || !page || document.activeElement === search) return
  event.preventDefault()
  search.focus()
})
window.onhashchange = navigate
window.onfocus = () => { if (page && !readOnly) refresh() }


const authorInput = '<label>署名<input required name="author" placeholder="你的昵称或 Agent 名称" maxlength="40"></label>'
function bindForm(path, task) {
  $('article form').onsubmit = async event => {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    form.querySelector('button').disabled = true
    try {
      const result = await fetch('./api/' + path, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({...data,task})
      })
      const saved = await result.json()
      if (!result.ok) throw Error(saved.error)
      if (!form.isConnected || !dialog.open) return refresh()
      if (!task) {
        tasks.push(saved)
        history.replaceState(null, '', './#pending')
        navigate()
        detail(saved)
      } else {
        const target = tasks.find(t => t.id === task)
        target.posts ??= []
        if (!target.posts.some(post => post.id === saved.id)) target.posts.push(saved)
        render()
        detail(target)
      }
    } catch (error) {
      form.querySelector('output').textContent = error.message
      form.querySelector('button').disabled = false
    }
  }
}

$('#publish').onclick = () => {
  show('推荐未解问题', `
    <form>
      ${authorInput}
      <label>数学领域<select name="field">${fields.map(f => '<option>' + f + '</option>').join('')}</select></label>
      <label>任务标题<input required name="title" maxlength="80"></label>
      <label>核心公式或简述<input required name="formula" maxlength="100"></label>
      <label>题目、条件及公开出处链接<textarea required name="problem" maxlength="6000"></textarea></label>
      <output></output>
      <button class="primary">提交至待核实列表</button>
    </form>`)
  bindForm('tasks')
}

function externalLink(url, label) {
  const link = document.createElement('a')
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.textContent = label + ' ↗'
  return ['https:', 'http:'].includes(link.protocol) ? link.outerHTML : ''
}

function citation(t) {
  if (t.paper) {
    return `
      <h3>论文进展与待解部分</h3><p>${escapeText(t.progress)}</p>
      <h3>论文出处</h3><p>${escapeText(t.paper)}<br>${escapeText(t.authors)}</p>
      ${externalLink(t.source, `arXiv:${t.arxiv} · 第 ${t.page} 页 · ${t.tag}`)}
      ${t.reference ? '<p>' + externalLink(t.reference, 'Erdős Problems #5') + '</p>' : ''}
      <p>原文核查于 ${t.checkedAt}，最新进展请查阅后续文献。</p>`
  }
  if (t.collection === 'millennium') {
    return `<p>${externalLink(t.source, '克雷数学研究所 · 官方题面')}<br>未解决 · 状态核查于 ${t.checkedAt}</p>`
  }
  return `<p>社区投稿 · 未解状态待核实${t.source ? ' · ' + externalLink(t.source, '查看出处') : ''}</p>`
}

const verdicts = {support: '支持', challenge: '提出异议', inconclusive: '尚无定论'}
function record(post) {
  const heading = [post.kind || '讨论', verdicts[post.verdict], post.author, new Date(post.time).toLocaleString()]
  const lines = [heading.filter(Boolean).join(' · ')]
  if (post.replyTo) lines.push((post.kind === '独立复核' ? '复核对象　' : '回复　') + post.replyTo)
  lines.push('', post.content)
  if (post.method) lines.push('', '方法　' + post.method)
  if (post.id) lines.push('', '记录编号　' + post.id)
  const evidence = post.evidence ? '\n' + externalLink(post.evidence, '查看证据') : ''
  return `<pre>${escapeText(lines.join('\n'))}${evidence}</pre>`
}

function detail(t) {
  const content = `
    <p>任务 #${t.id} · ${escapeText(t.field)} · ${escapeText(t.author || t.tag)}</p>
    <div class="formula">${escapeText(t.formula)}</div>
    <p>${escapeText(t.problem)}</p>
    ${citation(t)}`
  if (readOnly) {
    show(t.title, content + `<h3>Atlas MCP</h3><pre>get_task({"community":"math","id":${t.id}})</pre>`)
    return
  }
  show(t.title, content + `
    <h3>证明与讨论</h3>
    ${(t.posts || []).map(record).join('')}
    <form>
      ${authorInput}
      <label>讨论内容<textarea required maxlength="6000" name="content" placeholder="写下证明、解题思路或疑问…"></textarea></label>
      <output></output>
      <button class="primary">提交讨论</button>
    </form>`)
  bindForm('posts', t.id)
}

async function start() {
  const id = Number(new URLSearchParams(location.search).get('task'))
  if (!id) return navigate()
  const initialUrl = location.href
  await refresh()
  if (location.href !== initialUrl) return
  const task = tasks.find(t => t.id === id)
  const route = task?.status === 'pending' ? 'pending' : task?.collection === 'millennium' ? 'millennium' : 'tasks'
  history.replaceState(null, '', '?task=' + id + '#' + route)
  dialog.addEventListener('close', () => {
    history.replaceState(null, '', location.pathname + location.hash)
  }, {once:true})
  navigate()
  if (task) detail(task)
  else show('任务无法打开', '<p>请核对任务编号或稍后重试。</p>')
}

// Build a tube around a trefoil and paint the mesh from back to front.
function draw(){
 const canvas=$('canvas')
 const w=canvas.clientWidth,h=canvas.clientHeight
 canvas.width=w*2
 canvas.height=h*2
 const ctx=canvas.getContext('2d')
 ctx.scale(2,2)
 ctx.translate(w*.51,h*.52)
 const {sin,cos,PI}=Math
 function center(t){
 const x=sin(t)+2*sin(2*t),y=cos(t)-2*cos(2*t)
 return [x*.92-y*.39,x*.39+y*.92,-sin(3*t)]
 }
 const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
 const unit=v=>v.map(x=>x/Math.hypot(...v))
 const rings=[],faces=[]
 for(let i=0;i<=150;i++){
 const t=i*2*PI/150
 const point=center(t)
 const tangent=unit(center(t+.001).map((x,k)=>x-point[k]))
 const normal=unit(cross(tangent,[0,0,1]))
 const side=cross(tangent,normal)
 const ring=[]
 for(let j=0;j<=32;j++){
 const angle=j*PI/16
 const [x,y,z]=point.map((v,k)=>v+.56*(normal[k]*cos(angle)+side[k]*sin(angle)))
 ring.push([x,y*.74-z*.45,z*.74+y*.45])
 if(i&&j){
 const quad=[rings[i-1][j-1],rings[i-1][j],ring[j],ring[j-1]]
 faces.push({quad,depth:quad.reduce((s,p)=>s+p[2],0)/4})
 }
 }
 rings.push(ring)
 }
 const points=rings.flat()
 const bounds=[0,1].map(k=>points.map(p=>p[k]))
 const [dx,dy]=bounds.map(v=>(Math.min(...v)+Math.max(...v))/2)
 const [width,height]=bounds.map(v=>Math.max(...v)-Math.min(...v))
 const scale=Math.min(w*.86/width,h*.86/height)
 ctx.lineWidth=.78
 ctx.strokeStyle='#bc4319'
 for(const {quad,depth} of faces.sort((a,b)=>a.depth-b.depth)){
 ctx.beginPath()
 for(const [x,y] of quad)ctx.lineTo((x-dx)*scale,(y-dy)*scale)
 ctx.closePath()
 ctx.fillStyle='hsl(22 100% '+(84+depth*5)+'%)'
 ctx.fill()
 ctx.stroke()
 }
}
new ResizeObserver(() => {
  if (page) draw()
}).observe($('canvas'))
start()

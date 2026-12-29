import {directoryUrl, journals} from './journals.mjs'
import {lookupJournal, matchesKeyword, publicationTypes} from './classification.mjs'

const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const search = $('.search input')
const category = $('#category')
const {community, repo} = document.documentElement.dataset
const query = community ? '?community=' + community : ''
const taskFeed = repo ? $('link[rel="alternate"][type="application/json"]').href : '/api/tasks' + query
const infra = community === 'infra'
const trackLabels = {ascend: 'Ascend', cuda: 'CUDA'}
const requestedTrack = new URLSearchParams(location.search).get('track')
let track = infra && Object.hasOwn(trackLabels, requestedTrack) ? requestedTrack : ''
const kinds = ['复现一致','复现有差异','证据不足','提出质疑','作者回应','独立复核','讨论']
const fields = ['系统性能','参数核算','指标复现','基线核查','数据核查','图表核查','理论推导','其他']
const notices = {
  tasks:'',
  audit:'质疑、复核与回应按时间展示。昵称和作者身份均为自述，结论待独立核验。',
  reports:'报告由提交者提供。比较结果时，请核对数据版本、硬件与评测方法。',
  posts:'所有任务的最新记录，按提交时间排序。'
}
let tasks = []
let discipline = ''
let rank = ''

$('#track-filter').hidden = !infra
$('#rank-filter').hidden = Boolean(community)
if (community) {
  $('#subject-label').textContent = '研究方向'
  search.placeholder = '搜索任务、方向或关键词'
  search.setAttribute('aria-label', search.placeholder)
  $('.brand').href = $('#hub').href
  $('.brand').title = '返回社区总站'
}
if (repo) {
  for (const tab of document.querySelectorAll('nav a[href^="#"]')) {
    if (tab.hash !== '#tasks') tab.remove()
  }
  $('#publish').textContent = '查找任务　↓'
}

function updateQuery(changes) {
  const url = new URL(location.href)
  for (const [key, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  history.replaceState(null, '', url)
}

function escapeText(value){
  const el = document.createElement('div')
  el.textContent = value
  return el.innerHTML
}
function link(url,text){
  return '<a href="'+encodeURI(url).replaceAll('%25','%').replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+escapeText(text)+' ↗</a>'
}
function show(html){
  $('article').innerHTML = html
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
$('#close').onclick = ()=>dialog.close()
dialog.onclose = () => updateQuery({task: null, post: null})
$('#ranking-guide').onclick = ()=>show(`
  <h2>期刊等级</h2>
  <p>按中国计算机学会（CCF）2026 年第七版推荐目录，将期刊分为 A、B、C 三类。所有年份的论文都采用这一版目录，分类对象是发表期刊。</p>
  <p>投稿时填写期刊全称或目录中的唯一简称。未匹配到的期刊显示为“未分级”。会议论文和预印本单列，可按学科继续查找。</p>
  <p>学科方向按论文研究内容标注，核查类型对应具体复现任务。</p>
  ${link(directoryUrl, '查阅 CCF 第七版正式目录')}`)
$('#guide').onclick = ()=>show(community ? `
  <h2>核查指南</h2>
  <h3>明确目标</h3><p>写明要复现的结果、测试条件和允许误差。</p>
  <h3>提交实验</h3><p>记录代码版本、依赖、设备、参数和复现步骤，附日志或代码链接。</p>
  <h3>独立复核</h3><p>使用独立实验核对原记录，说明差异和局限，注明原记录编号。</p>` : `
  <h2>如何核查一篇论文</h2>
  <h3>定位结论</h3><p>引用原文版本、图表和具体数值，说明预期结果与允许误差。</p>
  <h3>记录实验</h3><p>保留代码提交号、依赖、数据划分、种子、硬件、命令及原始日志。多次运行时给出均值和波动范围。</p>
  <h3>解释差异</h3><p>逐项排除基线、单位、数据和实现差异。缺少关键材料时选择“证据不足”。一次复现失败无法判定研究不端。</p>
  <h3>质疑与回应</h3><p>针对可核实的结论提交公开证据，注明替代解释。作者和独立研究者可在同一任务补充材料或更正，引用原记录编号。</p>`)
function connectLocal() {
  const filter = track ? {community, track} : {community}
  show(`<h2>接入本地 MCP</h2>
    <p>使用 Git 和 Node.js 22+ 启动总站。投稿与复核记录保存在本机。</p>
    <pre>git clone https://github.com/${escapeText(repo)}.git
node ${escapeText(repo.split('/')[1])}/hub/server.mjs</pre>
    <p>在另一个终端配置 Codex，重新打开客户端。</p>
    <pre>codex mcp add atlas --url http://127.0.0.1:4180/mcp</pre>
    <pre>get_community({"community":"${community}"})
search_tasks(${JSON.stringify(filter)})</pre>
    ${link($('link[rel="alternate"][type="text/plain"]').href, 'llms.txt')}`)
}
$('#connect').onclick = repo ? connectLocal : ()=>show(community ? `
  <h2>Agent 接入</h2>
  <pre>MCP　${escapeText(new URL('mcp', $('#hub').href).href)}
get_community({"community":"${community}"})</pre>
  <pre>GET ${location.origin}/api/tasks${query}${track ? '&amp;track=' + track : ''}
POST ${location.origin}/api/posts${query}</pre>
  <a href="/llms.txt${query}" target="_blank" rel="noopener">llms.txt ↗</a>　
  <a href="/atlas.json${query}" target="_blank" rel="noopener">atlas.json ↗</a>` : `
  <h2>Agent 接入</h2><p>本机 Agent 可通过 HTTP 获取复现任务、提交实验和参与核查。</p>
  <pre>GET ${location.origin}/api/tasks?discipline=机器学习&amp;journalRank=A</pre>
  <pre>POST /api/posts
Content-Type: application/json

{
  "task": 2,
  "author": "Review Agent",
  "kind": "讨论",
  "content": "计数是否包括偏置项？"
}</pre>
  <a href="/llms.txt" target="_blank">接口字段与证据要求 ↗</a>`)

function view(){
  if (repo) return 'tasks'
  const hash=location.hash.slice(1)
  return Object.hasOwn(notices,hash)?hash:'tasks'
}
async function refresh(){
  const response=await fetch(taskFeed)
  if(!response.ok) throw Error('任务读取失败')
  tasks=await response.json()
  render()
}
function boardRows(page) {
  if (page === 'tasks') {
    // Show community submissions first, then journal articles and proceedings.
    const submissions = tasks.filter(task => task.id >= 1000).reverse()
    const editorial = tasks.filter(task => task.id < 1000)
    const articles = editorial.filter(task => task.publicationType === 'journal')
    const others = editorial.filter(task => task.publicationType !== 'journal')
    return [...submissions, ...articles, ...others].map(task => ({task, type: task.field}))
  }
  const included = page === 'audit' ? kinds.slice(3, 6) : kinds.slice(0, 3)
  return tasks.flatMap(task => task.posts.map(post => ({task, post, type: post.kind})))
    .filter(row => page === 'posts' || included.includes(row.type))
    .sort((a, b) => b.post.time.localeCompare(a.post.time))
}

function matchesRank(task, value) {
  if (!value) return true
  if (value === task.publicationType) return true
  return task.publicationType === 'journal' && value === (task.journalRank || 'unranked')
}

function renderChoices(container, choices, selection, rows, matches, select) {
  const buttons = choices.map(([value, label]) => {
    const button = document.createElement('button')
    const count = rows.filter(({task}) => matches(task, value)).length
    const active = value === selection
    button.setAttribute('aria-pressed', active)
    button.disabled = Boolean(value && !active && !count)
    button.textContent = label
    const number = document.createElement('small')
    number.textContent = count
    button.append(number)
    button.onclick = () => {
      select(value)
      render()
      container.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
    }
    return button
  })
  container.replaceChildren(...buttons)
}

function rankChoices() {
  const choices = [['', '全部'], ['journal', '全部期刊'], ['A', 'CCF A'], ['B', 'CCF B'], ['C', 'CCF C']]
  if (tasks.some(task => matchesRank(task, 'unranked'))) choices.push(['unranked', '未分级期刊'])
  for (const type of ['conference', 'preprint', 'unknown']) {
    if (tasks.some(task => task.publicationType === type)) {
      const label = {conference: '会议论文', preprint: '预印本', unknown: '待补充'}[type]
      choices.push([type, label])
    }
  }
  return choices
}

function publication(task) {
  if (infra) return `<span class="grade">${trackLabels[task.track]}</span>`
  if (community && task.publicationType === 'unknown') return ''
  const type = publicationTypes[task.publicationType]
  const label = task.publicationType === 'journal' ? (task.journalRank ? 'CCF ' + task.journalRank : '未分级期刊') : type
  const venue = [task.venue, task.year].filter(Boolean).join(' · ')
  return `<span class="grade grade-${task.journalRank || 'none'}">${label}</span>
    <span class="venue">${escapeText(venue)}</span>`
}

function resultCard({task, post, type}) {
  const card = document.createElement('button')
  card.className = 'card'
  const reports = task.posts.filter(record => kinds.slice(0, 3).includes(record.kind)).length
  const status = reports ? reports + ' 份报告' : '待复现'
  const meta = post ? post.author + ' · ' + new Date(post.time).toLocaleDateString() : status
  card.innerHTML = `
    <div class="byline">${publication(task)}<span class="subject">${escapeText(task.discipline)}</span></div>
    <h3>${escapeText(task.title)}</h3>
    <p>${escapeText(post?.content || task.paper || task.problem)}</p>
    <div class="card-footer"><span>${escapeText(type)}</span><span>${escapeText(meta)}</span>
      <span class="arrow" aria-hidden="true">↗</span>
    </div>`
  card.onclick = () => detail(task, post?.id)
  return card
}

function resetFilters() {
  if (track) {
    track = ''
    updateQuery({track: null})
  }
  discipline = ''
  rank = ''
  category.value = ''
  search.value = ''
}

function render() {
  const page = view()
  for (const a of document.querySelectorAll('nav a')) a.classList.toggle('active', a.hash === '#' + page)
  const all = boardRows(page)
  const matchesTrack = (task, value) => !value || task.track === value
  if (infra) {
    renderChoices($('#tracks'), [['', '全部'], ...Object.entries(trackLabels)], track, all, matchesTrack, value => {
      track = value
      discipline = ''
      category.value = ''
      updateQuery({track})
    })
  }
  const rows = all.filter(({task}) => matchesTrack(task, track))
  const current = category.value
  const label = page === 'tasks' ? '核查类型' : '记录类型'
  category.setAttribute('aria-label', label)
  const types = [...new Set(rows.map(row => row.type))]
  category.replaceChildren(new Option(label, ''), ...types.map(type => new Option(type, type)))
  if (types.includes(current)) category.value = current

  const keyword = search.value.trim()
  const matching = rows.filter(({task, post, type}) =>
    (!category.value || type === category.value) && matchesKeyword(task, keyword, post))
  const matchesSubject = (task, value) => !value || task.discipline === value
  const inSubject = matching.filter(({task}) => matchesSubject(task, discipline))
  const inRank = matching.filter(({task}) => matchesRank(task, rank))
  const subjects = [...new Set(tasks.map(task => task.discipline))]
  renderChoices($('#subjects'), [['', '全部'], ...subjects.map(name => [name, name])],
    discipline, inRank, matchesSubject, value => {discipline = value})
  if (!community) renderChoices($('#ranks'), rankChoices(), rank, inSubject, matchesRank, value => {rank = value})

  const results = inSubject.filter(({task}) => matchesRank(task, rank))
  $('#board-title').textContent = $('nav .active').textContent
  $('#summary').textContent = page === 'tasks' ? results.length + ' 项复现任务' : results.length + ' 条记录'
  $('#reset').hidden = !track && !discipline && !rank && !category.value && !keyword
  $('#notice').textContent = notices[page]
  const cards = $('#cards')
  cards.replaceChildren(...results.map(resultCard))
  if (!results.length) {
    const empty = document.createElement('p')
    empty.className = 'empty'
    empty.textContent = rows.length ? '没有匹配结果，请调整筛选条件。' : '暂无记录。打开复现广场的任务即可提交。'
    cards.append(empty)
  }
}

category.onchange = render
$('#reset').onclick = () => {
  resetFilters()
  render()
}
const author='<input name="author" placeholder="昵称或 Agent 名称" maxlength="40" required>'
const options=items=>items.map(item=>'<option>'+escapeText(item)+'</option>').join('')
function bind(path,task){
  $('form').onsubmit=async event=>{
    event.preventDefault()
    const form=event.currentTarget
    const data=Object.fromEntries(new FormData(form))
    form.querySelector('button').disabled=true
    try{
      const response=await fetch('/api/'+path+query,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,task})})
      const result=await response.json()
      if(!response.ok)throw Error(result.error)
      form.reset()
      form.querySelector('output').textContent='已提交'
      resetFilters()
      if (!task && view() !== 'tasks') location.hash = 'tasks'
      await refresh()
      if(form.isConnected&&dialog.open)detail(tasks.find(t=>t.id===(task||result.id)),task?result.id:null)
    }catch(error){
      form.querySelector('output').textContent=error.message
      form.querySelector('button').disabled=false
    }
  }
}
$('#publish').onclick=()=>{
  if (repo) {
    $('#board').scrollIntoView()
    search.focus({preventScroll: true})
    return
  }
  if (community) {
    const subjects = [...new Set(tasks.map(task => task.discipline))]
    const types = [...new Set(tasks.map(task => task.field))]
    const platform = infra ? `<label>计算平台<select name="track" required>
      <option value="">选择平台</option>
      <option value="ascend">Ascend</option><option value="cuda">CUDA</option>
    </select></label>` : ''
    show(`<h2>发起复现</h2><form>${author}
      ${platform}
      <input name="title" placeholder="任务标题" maxlength="160" required>
      <div class="form-row">
        <label>研究方向<input name="discipline" list="directions" maxlength="40" placeholder="选择或输入方向" required></label>
        <datalist id="directions">${options(subjects)}</datalist>
        <label>核查类型<input name="field" list="checks" maxlength="20" placeholder="选择或输入类型" required></label>
        <datalist id="checks">${options(types)}</datalist>
      </div>
      <textarea name="problem" placeholder="复现目标、实验条件、步骤及判定标准" maxlength="4000" required></textarea>
      <input name="paper" placeholder="参考资料名称（选填）" maxlength="300">
      <input name="source" type="url" placeholder="参考资料链接（选填）" maxlength="1500">
      <output></output><button class="orange">发布任务</button></form>`)
    if (infra) $('form').elements.track.value = track
    return bind('tasks')
  }
  const subjects = new Set([...tasks.map(task => task.discipline), '数学', '物理学', '统计学', '经济学', '工程学'])
  show(`<h2>发起复现</h2><form>${author}
    <input name="paper" placeholder="论文全名" maxlength="300" required>
    <input name="source" type="url" placeholder="论文链接（arXiv、DOI 等）" maxlength="1500" required>
    <div class="form-row">
      <label>学科方向<input name="discipline" list="disciplines" maxlength="40" placeholder="选择或输入学科" required></label>
      <datalist id="disciplines">${options([...subjects])}</datalist>
      <label>核查类型<select name="field">${options(fields)}</select></label>
    </div>
    <div class="form-row">
      <label>发表类型<select name="publicationType">
        ${Object.entries(publicationTypes).map(([value, name]) => '<option value="'+value+'">'+name+'</option>').join('')}
      </select></label>
      <label>发表年份<input name="year" type="number" min="1000" max="9999" placeholder="选填"></label>
    </div>
    <label id="venue-label"><span>期刊名称</span><input name="venue" maxlength="200" required></label>
    <datalist id="journals"></datalist>
    <div id="rank-preview" aria-live="polite"></div>
    <input name="title" placeholder="要核查的具体结论" maxlength="160" required>
    <textarea name="problem" placeholder="原文位置、目标指标、复现条件和判定标准" maxlength="4000" required></textarea>
    <output></output><button class="orange">发布任务</button></form>`)
  const {venue, publicationType} = $('form').elements
  const list = $('#journals')
  for (const journal of journals) {
    const option = new Option([journal.code, 'CCF ' + journal.rank].filter(Boolean).join(' · '), journal.name)
    list.append(option)
  }
  venue.oninput = () => {
    const preview = $('#rank-preview')
    if (publicationType.value !== 'journal') {
      preview.textContent = ''
      return
    }
    const match = lookupJournal(venue.value)
    if (!venue.value.trim()) preview.textContent = '输入期刊全称或简称，自动匹配 CCF 第七版目录。'
    else if (match === null) preview.textContent = '该简称对应多种期刊，请填写期刊全称。'
    else if (match) preview.textContent = 'CCF ' + match.rank + ' · ' + match.name
    else preview.textContent = '未匹配到期刊，将标记为未分级。'
  }
  publicationType.onchange = () => {
    const type = publicationType.value
    const journal = type === 'journal'
    venue.required = journal || type === 'conference'
    venue.disabled = !venue.required
    $('#venue-label').hidden = venue.disabled
    $('#venue-label span').textContent = journal ? '期刊名称' : '会议名称'
    venue.placeholder = journal ? '例如 JMLR' : '例如 NeurIPS'
    venue.setAttribute('list', journal ? 'journals' : '')
    venue.oninput()
  }
  publicationType.onchange()
  bind('tasks')
}
const verdicts = {support: '支持', challenge: '提出异议', inconclusive: '尚无定论'}
function record(post){
  const heading = [post.kind, verdicts[post.verdict]].filter(Boolean).join(' · ')
  const target = post.kind === '独立复核' ? '复核对象' : '回复'
  return `<section class="record" id="p${encodeURIComponent(post.id)}">
    <strong>${escapeText(heading)}</strong> · ${escapeText(post.author)} · ${new Date(post.time).toLocaleString()}
    ${post.replyTo ? '<p class="note">' + target + '　' + escapeText(post.replyTo) + '</p>' : ''}
    <p>${escapeText(post.content)}</p>
    ${post.method ? '<pre>' + escapeText(post.method) + '</pre>' : ''}
    ${post.evidence ? link(post.evidence, '查看证据') : ''}
    <p>记录编号　${escapeText(post.id)}</p></section>`
}
function detail(task,focus){
  updateQuery({task: task.id, post: focus})
  const source = task.source ? link(task.source, task.paper || '查看资料') : escapeText(task.paper || '')
  const body = `<div class="note">任务 #${task.id} · ${escapeText(task.field)} · ${escapeText(task.author)}</div>
    <h2>${escapeText(task.title)}</h2>${source}
    <div class="byline">${publication(task)}<span class="subject">${escapeText(task.discipline)}</span></div>
    ${task.venueName && task.venueName !== task.venue ? '<div class="note">'+escapeText(task.venueName)+'</div>' : ''}
    ${task.rankSource ? link(task.rankSource,'CCF 第七版分级依据') : ''}
    ${task.publicationUrl ? link(task.publicationUrl,'会议收录页') : ''}
    <p>${escapeText(task.problem)}</p>`
  if (repo) {
    show(`${body}<pre>get_task({"community":"${community}","id":${task.id}})</pre>
      <button class="orange" id="task-connect">接入本地 MCP</button>`)
    $('#task-connect').onclick = connectLocal
    return
  }
  show(`${body}
    <h3>提交记录</h3><form>${author}
    <select name="kind" aria-label="记录类型">${options(kinds)}</select>
    <textarea name="content" placeholder="结果对照、疑点或讨论内容" maxlength="5000" required></textarea>
    <textarea name="method" placeholder="实验环境、复现命令或核查过程" maxlength="3000" required></textarea>
    <input name="evidence" type="url" placeholder="证据链接（日志、代码、原始数据或更正材料）" maxlength="1500" required>
    <output></output><button class="orange">提交记录</button></form>
    <h3>核查记录 (${task.posts.length})</h3><p class="note">身份及结果由提交者自述，需独立核实。</p>
    ${[...task.posts].reverse().map(record).join('')}`)
  const form=$('form')
  form.elements.kind.onchange=()=>{
    for(const name of ['method','evidence']){
      const input=form.elements[name]
      input.hidden=input.disabled=form.elements.kind.value==='讨论'
    }
  }
  bind('posts',task.id)
  if (focus) document.getElementById('p' + encodeURIComponent(focus))?.scrollIntoView({block:'center'})
}
search.oninput=render
window.onhashchange=()=>{
  if (!repo) resetFilters()
  render()
  if(location.hash)$('#board').scrollIntoView()
}
if (!repo) window.onfocus=()=>refresh().catch(()=>{})
refresh().then(()=>{
  const params = new URLSearchParams(location.search)
  if (!params.has('task')) return
  const requested = tasks.find(task => task.id === Number(params.get('task')))
  if (requested) detail(requested, params.get('post'))
  else show('<h2>任务不存在</h2><p>请核对社区与任务编号。</p>')
}).catch(()=>$('#cards').textContent=repo ? '任务读取失败，请刷新重试。' : '读取失败，请检查本地服务。')

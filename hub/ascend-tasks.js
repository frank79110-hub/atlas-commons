// Appended to the pinned Ascend frontend. Use its card helpers and navigation sequence.
async function loadAtlasView(view, params, version) {
  if (view === 'news') return filterNews(params)
  if (view === 'papers') {
    params.set('tag', params.get('kind') || '')
    params.delete('tab')
    params.delete('kind')
  }
  try {
    const signal = view === 'work' ? AbortSignal.timeout(6500) : undefined
    return await api('v1/' + view + '?' + params, undefined, signal)
  } catch (error) {
    if (version !== seq) return
    if (view !== 'work') throw error
  }

  const issues = 'https://github.com/vogtsw/ascend-atlas/issues'
  const filtered = ['tag', 'source', 'status', 'target', 'model', 'project', 'page'].some(key => params.get(key))
  if (filtered) {
    $('#content').innerHTML = bar('实时筛选暂不可用。' + jump('tasks', '查看收录任务') + href(issues, 'GitHub Issues'))
    return
  }

  const response = await fetch('./tasks.json')
  if (!response.ok) throw Error('暂时无法读取任务索引')
  const tasks = await response.json()
  if (version !== seq) return
  const query = (params.get('q') || '').trim().toLowerCase()
  const cards = tasks.filter(task => task.ascendIssue &&
    [task.paper, task.title, task.problem, task.source].join(' ').toLowerCase().includes(query)
  ).map(task => card(task.title, tag(task.paper), para(task.problem), href(task.source, '查看原帖')))
  $('#summary').innerHTML = bar('实时服务暂不可用，显示已收录任务。' + href(issues, 'GitHub Issues'))
  $('#content').innerHTML = cards.length
    ? '<div class="aa-list aa-grid">' + cards.join('') + '</div>'
    : para('索引中没有匹配的任务。')
}

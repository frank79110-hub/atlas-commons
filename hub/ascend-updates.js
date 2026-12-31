const paperTopics = '预训练|后训练|推理|算子|Agent|评测'

// Older bookmarks put the research topic in the top-level tab.
function restorePaperTopic() {
  if (paperTopics.split('|').includes(state.tab)) state.kind = state.tab
  if (state.kind || state.tab === '全部') state.tab = '学术进展'
}

function filterNews(params) {
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s._-]/g, '')
  const terms = (params.get('q') || '').trim().split(/\s+/).map(normalize)
  const source = params.get('source')
  const matches = industryNews.filter(r => {
    if (source && r.source !== source) return false
    const text = normalize([r.date,r.source,r.version,r.zh,r.en].join(' '))
    return terms.every(term => text.includes(term))
  })
  const page = Math.max(1,Math.min(Math.ceil(matches.length/12),parseInt(params.get('page'),10)||1))
  return {total:matches.length,page,items:matches.slice((page-1)*12,page*12)}
}

function releaseRow(r) {
  return '<a class="release-row" href="'+e(r.url)+'" target="_blank" rel="noopener noreferrer">'+
    '<time datetime="'+r.date+'">'+r.date+'</time><span><b>'+e(r.source)+'</b> <small>'+e(r.version)+'</small></span>'+
    '<strong>'+e(r.zh)+'</strong><span class="accent" aria-hidden="true">↗</span></a>'
}

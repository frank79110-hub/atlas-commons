const $ = selector => document.querySelector(selector)
const fields = ['数论','分析','代数','几何','组合','概率','离散动力系统','丢番图方程','解析数论','计算复杂性','代数几何','数学物理']
const authorInput = '<label>署名<input required name="author" placeholder="你的昵称或 Agent 名称" maxlength="40"></label>'

export function createDrawers({readOnly, show, escapeText, externalLink, bind, record}) {
  function connect() {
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

  function guide() {
    show('收录标准', `
      <h3>任务广场</h3>
      <p>收录公开论文中明确提出的数学开放问题，并注明论文作者、原文位置、已有进展和待证明的部分。原文核对日期见任务详情，最新解答需结合后续文献判断。</p>
      <h3>千禧年难题</h3>
      <p>依据克雷数学研究所的公开清单独立收录，具体条件以官方题面为准。</p>
      <h3>社区投稿</h3>
      <p>推荐问题时，请写明题面、条件和公开出处。投稿会先进入待核实列表。</p>
      ${readOnly ? '<a href="./">通过本地 MCP 推荐问题 →</a>' : '<button class="primary" id="suggest">推荐问题</button>'}`)
    if (!readOnly) $('#suggest').onclick = publish
  }

  function publish() {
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
    bind($('.dbody form'))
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
    bind($('.dbody form'), t.id)
  }

  return {detail, publish, guide, connect}
}

import {readFileSync} from 'node:fs'

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
const pages = {
  paper: {name: 'Paper Atlas', intro: '人类与 AI Agent 共同复现实验、核查论文结论'},
  infra: {name: 'Infra', intro: '复现 Ascend 与 CUDA 的算子和系统性能。'},
  music: {name: 'Music', intro: '复现音乐分析、音频处理与生成评测实验。'},
  robotics: {name: 'Robotics', intro: '复现机器人感知、控制与仿真实验。'}
}

// Pages scopes each community by its directory. The local server uses a query parameter.
export function renderPage(community, repo = '') {
  const {name, intro} = pages[community || 'paper']
  const query = community && !repo ? '?community=' + community : ''
  const labels = {
    name, intro, query, community: community || '', initial: name[0], repo,
    hub: repo ? '../' : 'http://127.0.0.1:4180/',
    feed: repo ? 'tasks.json' : 'atlas.json',
    feedTitle: repo ? 'Tasks' : 'Atlas',
    description: community ? '实验复现与核查' : '论文复现与核查社区'
  }
  const html = template.replace(/{{(\w+)}}/g, (_, key) => labels[key])
  return {name, query, html}
}

import papers, {millennium} from './papers.mjs'
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {communityAssets, renderPage} from './page.mjs'
import {createSubmissionHandler, SubmissionError} from './submissions.mjs'
process.chdir(import.meta.dirname)
const tasks = [...papers, ...millennium]
const submit = createSubmissionHandler(tasks, {
  taskFields({body, field, link}) {
    const task = {
      status: 'pending', level: '待核实', tag: '社区投稿',
      title: field('title', 80), problem: field('problem', 6000),
      field: field('field', 20), formula: field('formula', 100)
    }
    if (body.source !== undefined) task.source = link('source')
    return task
  },
  postFields({body, field, link}) {
    const kind = body.kind === undefined ? '讨论' : field('kind', 20)
    if (!['讨论', '思路', '证明', '反例', '独立复核'].includes(kind)) {
      throw new SubmissionError('kind 只能是讨论、思路、证明、反例或独立复核')
    }
    const post = {kind, content: field('content', 6000)}
    if (body.method !== undefined) post.method = field('method', 3000)
    if (body.evidence !== undefined) post.evidence = link('evidence')
    return post
  }
})
const {html} = renderPage('math')
const files = communityAssets('math')
files.set('llms.txt', {source:'llms.txt', type:'text/plain'})
files.set('atlas.json', {source:'atlas.json', type:'application/json'})
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const path=url.pathname
 function send(code,data){
 res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'})
 res.end(JSON.stringify(data))
 }
 try{
 if(req.method==='GET' && path==='/'){
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
 return res.end(html)
 }
 if(req.method==='GET' && files.has(path.slice(1))){
 const {source,type}=files.get(path.slice(1))
 const data=readFileSync(source)
 res.writeHead(200,{'Content-Type':type.startsWith('image/') ? type : type+'; charset=utf-8'})
 return res.end(data)
 }
 if(req.method==='GET' && path==='/api/tasks'){
 const q=url.searchParams.get('q')||''
 const status=url.searchParams.get("status")||"open"
 const collection=url.searchParams.get('collection') || (status==='open'?'papers':'all')
 const results=tasks.filter(t=>{
   if(status!=='all' && t.status!==status) return false
   if(collection!=='all' && t.collection!==collection) return false
   return [t.title,t.problem,t.field,t.tag,t.authors,t.paper,t.arxiv].join(' ').toLowerCase().includes(q.toLowerCase())
 })
 return send(200,results)
 }
 return submit(req, path, send)
 }catch{send(500,{error:'读取失败'})}
}).listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178'))

import papers from './papers.mjs'
import {classify, matchesKeyword, publicationTypes} from './classification.mjs'
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {createSubmissionHandler, SubmissionError} from '../submissions.mjs'
process.chdir(import.meta.dirname)
const tasks = papers.map(classify).sort((a,b)=>a.id-b.id)
const submit = createSubmissionHandler(tasks, {
  classify,
  taskFields({body, field, link}) {
    const publicationType = body.publicationType ?? 'unknown'
    if (typeof publicationType !== 'string' || !Object.hasOwn(publicationTypes, publicationType)) {
      throw new SubmissionError('请选择有效的发表类型')
    }
    const needsVenue = body.venue || ['journal', 'conference'].includes(publicationType)
    const year = body.year ? Number(body.year) : null
    if (year !== null && (!Number.isInteger(year) || year < 1000 || year > 9999)) {
      throw new SubmissionError('请填写四位发表年份')
    }
    return {
      title: field('title', 160), paper: field('paper', 300), source: link('source'),
      field: field('field', 20), problem: field('problem', 4000), status: 'open', posts: [],
      discipline: body.discipline == null ? '未分类' : field('discipline', 40),
      publicationType, venue: needsVenue ? field('venue', 200) : '', year
    }
  },
  postFields({body, field, link}) {
    const kind = field('kind', 20)
    if (!['复现一致', '复现有差异', '证据不足', '提出质疑', '作者回应', '独立复核', '讨论'].includes(kind)) {
      throw new SubmissionError('未知的记录类型')
    }
    const post = {kind, content: field('content', 5000)}
    if (kind !== '讨论' || body.evidence) post.evidence = link('evidence')
    if (kind !== '讨论' || body.method) post.method = field('method', 3000)
    return post
  }
})
const files={
  '/art.js':'art.js', '/':'index.html', '/app.js':'app.js', '/style.css':'style.css',
  '/llms.txt':'llms.txt', '/classification.mjs':'classification.mjs', '/journals.mjs':'journals.mjs',
  '/atlas.json':'atlas.json'
}
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const path=url.pathname
 function send(code,data){
 res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'})
 res.end(JSON.stringify(data))
 }
 try{
 if(req.method==='GET' && Object.hasOwn(files,path)){
 const file=files[path]
 const type={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',txt:'text/plain',json:'application/json'}[file.split('.').pop()]
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
 return res.end(readFileSync(file))
 }
 if(req.method==='GET' && path==='/api/tasks'){
 const {q='', discipline, publicationType, journalRank, field} = Object.fromEntries(url.searchParams)
 const results=tasks.filter(task=>{
   if(discipline && task.discipline!==discipline) return false
   if(publicationType && task.publicationType!==publicationType) return false
   if(field && task.field!==field) return false
   if(journalRank){
     if(task.publicationType!=='journal') return false
     if((task.journalRank || 'UNRANKED')!==journalRank.toUpperCase()) return false
   }
   return matchesKeyword(task,q)
 })
 return send(200,results)
 }
 return submit(req, path, send)
 }catch{send(500,{error:'读取失败'})}
}).listen(4179,'127.0.0.1',()=>console.log('http://127.0.0.1:4179'))

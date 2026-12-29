import papers from './papers.mjs'
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {createSubmissionHandler, SubmissionError} from './submissions.mjs'
process.chdir(import.meta.dirname)
const millennium = [
 [101,'数论','黎曼猜想','Re(s) = 1/2','黎曼 ζ 函数的每个非平凡零点，实部是否都恰好等于 1/2？验证有限多个零点只能提供数值证据。','riemann-hypothesis'],
 [102,'计算复杂性','P 与 NP 问题','P ≟ NP','如果一个判定问题的肯定答案有可在多项式时间内验证的多项式长度证书，是否总能在确定性多项式时间内判定该问题？','p-vs-np'],
 [103,'分析','纳维–斯托克斯方程','∇ · u = 0','对于三维不可压缩流体，满足规定条件的光滑无散初值是否总能产生全局光滑解？证明全局存在与光滑性，或按官方条件构造发生失效的例子。','navier-stokes-equation'],
 [104,'代数几何','霍奇猜想','H²ᵖ(X, ℚ) ∩ Hᵖ˒ᵖ(X)','给定光滑复射影簇 X，每个有理霍奇类是否都可以写成余维 p 的代数子簇的上同调类的有理线性组合？','hodge-conjecture'],
 [105,'数论','伯奇与斯温纳顿–戴尔猜想','ordₛ₌₁ L(E,s) = rank E(ℚ)','对任意定义在有理数域上的椭圆曲线 E，其 L 函数在 s = 1 处的零点阶数是否恰好等于有理点群的秩？','birch-and-swinnerton-dyer-conjecture'],
 [106,'数学物理','杨–米尔斯理论与质量间隙','Δ > 0','对任意紧单规范群，在四维欧氏空间上严格构造满足官方公理要求的非平凡量子杨–米尔斯理论，并证明真空之上存在严格为正的质量间隙。','yang-mills-the-maths-gap']
].map(([id,field,title,formula,problem,slug])=>({
 id,field,title,formula,problem,status:'open',collection:'millennium',checkedAt:'2026-12-29',
 source:'https://www.claymath.org/millennium/'+slug+'/',
 tag:'克雷数学研究所',level:'未解决'
}))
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
const files={
 '/':'index.html',
 '/app.js':'app.js',
 '/welcome.js':'welcome.js',
 '/style.css':'style.css',
 '/summit.webp':'summit.webp',
 '/llms.txt':'llms.txt',
 '/atlas.json':'atlas.json',
 '/LICENSE-Ascend-Atlas.txt':'LICENSE-Ascend-Atlas.txt'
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
 const type={html:'text/html',js:'text/javascript',css:'text/css',txt:'text/plain',webp:'image/webp',json:'application/json'}[file.split('.').pop()]
 const data=readFileSync(file)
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

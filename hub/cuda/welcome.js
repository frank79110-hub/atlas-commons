'use strict';
(()=>{
 const root=document.querySelector('#welcome');
 const el=selector=>root.querySelector(selector);
 const all=selector=>[...root.querySelectorAll(selector)];
 const site='https://xatlas-ai.github.io/xatlas-cuda/';
 const pkg=site+'cuda-atlas-mcp.tgz';
 const cases=[
  ["CUDA 待适配","CUDA gaps",'用 search_operators({"platform":"both","cuda":"missing"}) 查找 Hugging Face 和魔搭都有条目的待适配算子。按 taskIds 读取任务，核对 proof，说明具体版本、缺失功能、可用对照和验收条件。','Use search_operators({"platform":"both","cuda":"missing"}) for CUDA gaps listed on Hugging Face and ModelScope. Follow taskIds and proof to identify the exact version, missing feature, reference and acceptance criteria.'],
  ["查找任务","Find tasks","用 search_tasks 搜索 H100，选一项与本机匹配的问题。用 get_task 查看目标，并检查上游状态，给出复现方案。","Search tasks for H100, use get_task and check the source before proposing a reproduction."],
  ["模型推理","Models","用 search_models 查询 Qwen3 模型。比较相同请求下的显存、首 token 时延和解码吞吐，列出需要固定的条件。","Find Qwen3 with search_models and plan a controlled comparison of memory, TTFT and throughput."],
  ["算子优化","Kernels","用 search_operators 查找 RMSNorm。设计一个 BF16 对照实验，固定输入、预热和计时边界，说明如何核验精度。","Look up RMSNorm with search_operators and design a BF16 experiment with an accuracy check."],
  ["开源仓库","Projects","用 search_projects 查找分布式通信工具，说明 NCCL 与 NCCL Tests 各自的用途。","Use search_projects to distinguish NCCL and NCCL Tests."],
  ["论文复现","Papers","用 search_papers 查 FlashAttention，在论文与实现中核对 GPU、精度和输入形状，再列出一项可复验的对照。","Look up FlashAttention with search_papers. Check the GPU, precision and shapes before proposing a comparison."],
  ["排查问题","Field notes","用 search_experiences 查找 AllReduce 掉速问题，列出网络、拓扑和消息尺寸的排查顺序。","Use search_experiences to diagnose slow AllReduce by topology and message size."],
  ["推理基线","Benchmarks","用 list_baselines 查询 B300，只在相同 MLPerf 组内比较系统总吞吐，标明硬件差异和来源。","Use list_baselines for B300. Compare MLPerf results only within groups and cite sources."],
  ["提交复现","Share results","用 prepare_post 草拟实验记录，注明环境、版本、复现步骤、对照与限制，生成 GitHub 预填链接。","Use prepare_post to draft a GitHub report with versions, reproduction steps, controls and limits."]
 ];
 const clients=['Claude Code','DSH','Codex','Cursor','OpenCode','Gemini CLI'];
 const labels=all('[data-en]').map(node=>[node,node.textContent]);
 const box=el('#connectText'), choices=el('#connectChoices'), copy=el('#connectCopy');
 const drafts=new Map();
 let lang='zh',mode='agent',client=clients[0],example=0,timer,prompt=false;
 try{if(localStorage.getItem('atlas-welcome-lang')==='en')lang='en'}catch{}
 const l=(zh,en)=>lang==='zh'?zh:en;
 const draftKey=()=>lang+example;
 function setup(args){
   const config={command:'npx',args},exec='npx '+args.join(' ');
   const name='cuda-atlas';
   switch(client){
    case 'Claude Code':return {command:'claude mcp add --transport stdio '+name+' -- '+exec};
    case 'DSH':return {fields:[name,'npx',...args]};
    case 'Codex':return {command:'codex mcp add '+name+' -- '+exec};
    case 'Cursor':return {file:'~/.cursor/mcp.json',json:{mcpServers:{[name]:config}}};
    case 'OpenCode':return {file:'opencode.json',json:{mcp:{[name]:{type:'local',command:['npx',...args],enabled:true}}}};
    case 'Gemini CLI':return {command:'gemini mcp add '+name+' '+exec};
   }
 }
 function fit(){
   if(!box.clientWidth)return;
   box.style.height='auto';
   box.style.height=box.scrollHeight+'px';
 }
 function caption(){
   clearTimeout(timer);
   copy.querySelector('span').textContent=prompt?l('复制指令','Copy prompt'):['OpenCode','Cursor'].includes(client)?l('复制配置','Copy config'):l('复制命令','Copy command');
   copy.disabled=!box.value.trim();
 }
 function dshFields(values){
   const fields=[l('名称','Name'),l('启动命令','Command'),...values.slice(2).map((_,i)=>l('参数 ','Arg ')+(i+1))];
   el('#dshFields').replaceChildren(...values.map((value,i)=>{
     const row=document.createElement('div'),label=document.createElement('span'),code=document.createElement('code'),button=document.createElement('button');
     label.textContent=fields[i];
     code.textContent=value;
     button.textContent=l('复制','Copy');
     button.setAttribute('aria-label',l('复制','Copy ')+fields[i]);
     button.onclick=async()=>{
       try{await navigator.clipboard.writeText(value);button.textContent=l('已复制','Copied')}
       catch{
         const range=document.createRange();
         range.selectNodeContents(code);
         const selection=window.getSelection();
         selection.removeAllRanges();selection.addRange(range);
         button.textContent=l('已选中','Selected');
       }
       setTimeout(()=>button.textContent=l('复制','Copy'),1800);
     };
     row.append(label,code,button);return row;
   }));
 }
 function choose(){
   const args=['-y','--package='+pkg,'cuda-atlas-mcp'];
   const info=setup(args);
   const fields=!prompt&&!!info.fields;
   const help=el('#connectHelp');
   all('#connectChoices button').forEach((b,i)=>b.setAttribute('aria-pressed',String(prompt?i===example:clients[i]===client)));
   el('#dshFields').hidden=!fields;
   el('#dshFields').replaceChildren();
   el('.connectCode').hidden=fields;
   box.readOnly=!prompt;box.value='';
   if(prompt){
    help.textContent=l('复制给已接入 CUDA Atlas MCP 的 Agent。','Send this to an agent with CUDA Atlas MCP.');
    box.value=drafts.get(draftKey())??(l('使用 CUDA Atlas MCP。','Use CUDA Atlas MCP. ')+cases[example][lang==='zh'?2:3]);
   }else{
    let tip='';
     if(fields){tip+=l('DSH 连接器 → 添加 MCP 服务器 → 本地命令，逐行填写。','DSH Connectors → Add MCP server → Local command. Add arguments separately.');dshFields(info.fields)}
     else if(info.json)tip+=l('合并到 '+info.file+' 后重启客户端。','Merge into '+info.file+' and restart.');
     else tip+=l('在终端运行并重开 '+client+'。需 Node.js 22+。','Run in a terminal and reopen '+client+'. Requires Node.js 22+.');
    help.textContent=tip+l(' 查询在本地完成，投稿生成 GitHub 草稿。',' Search locally and draft GitHub issues.');
    box.value=info.json?JSON.stringify(info.json,null,2):info.command||'';
   }
   box.setAttribute('aria-label',prompt?l('Agent 指令','Agent prompt'):l('MCP 配置','MCP configuration'));
   caption();fit();
 }
 function display(){
   root.lang=lang==='zh'?'zh-CN':'en';
   document.documentElement.lang=root.lang;
   el('#labQuery').placeholder=l('例如：H100、vLLM、FP8 或 NCCL','Try H100, vLLM, FP8 or NCCL');
   el('#labQuery').setAttribute('aria-label',l('查询任务','Search tasks'));
   for(const [node,zh] of labels)node.textContent=l(zh,node.dataset.en);
   if(!root.hidden)document.title='CUDA Atlas · '+el('.skyTitle').textContent;
   all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
   all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
   el('#localLab').hidden=mode!=='lab';
   el('#connectSetup').hidden=mode==='lab';
   if(mode==='lab')return;
   el('#examples').setAttribute('aria-pressed',String(prompt));
   el('#examples').textContent=prompt?l('返回配置','Back to setup'):l('示例指令','Examples');
   choices.classList.toggle('clients',!prompt);
   choices.setAttribute('aria-label',prompt?l('示例','Examples'):l('客户端','Client'));
   choices.replaceChildren(...(prompt?cases:clients).map((item,index)=>{
     const button=document.createElement('button');
     button.textContent=prompt?l(item[0],item[1]):item;
     button.onclick=()=>{if(prompt)example=index;else client=item;choose()};
     return button;
   }));
   choose();
 }
 all('[data-lang]').forEach(b=>b.onclick=()=>{
   lang=b.dataset.lang;
   try{localStorage.setItem('atlas-welcome-lang',lang)}catch{}
   display();
   if(mode==='lab' && el('#labOutput a') && el('#labQuery').value.trim()) el('#labForm').requestSubmit();
 });
 all('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;display()});
 el('#examples').onclick=()=>{prompt=!prompt;display()};
 box.oninput=()=>{drafts.set(draftKey(),box.value);caption();fit()};
 copy.onclick=async()=>{
   try{
     await navigator.clipboard.writeText(box.value);
     copy.querySelector('span').textContent=l('已复制','Copied');
   }catch{
     box.focus();box.select();
     copy.querySelector('span').textContent=l('已选中，请复制','Copy selection');
   }
   clearTimeout(timer);timer=setTimeout(caption,2200);
 };
 window.addEventListener('resize',()=>{if(!root.hidden)fit()});
 display();
 const out=el('#labOutput');
 const query=el('#labQuery');
 let searchId=0;
 async function index(file) {
   const r=await fetch(file,{signal:AbortSignal.timeout(4500)});
   if(!r.ok) throw Error();
   return r.json();
 }
 el('#labForm').onsubmit=async event=>{
   event.preventDefault();
   const id=++searchId;
   const q=query.value.trim();
   if(!q)return;
   const terms=q.toLowerCase().split(/\s+/);
   out.textContent='…';
   try {
     const [tasks,catalog,en]=await Promise.all([
       index(site+'tasks.json').catch(()=>index('./tasks.json')),
       index(site+'catalog.json').catch(()=>({})),
       index(site+'assets/en.json').catch(()=>({}))
     ]);
     if(id!==searchId)return;
     const results=[];
     const sections={
       tasks:l('任务','Task'),models:l('模型','Model'),operators:l('算子','Operator'),
       projects:l('仓库','Repository'),people:l('经验','Insight'),papers:l('论文','Paper'),board:l('基线','Benchmark')
     };
     for(const section of Object.keys(sections)){
       const records=section==='tasks'?tasks:catalog[section]||[];
       const matches=records.filter(r=>{
         const translated=JSON.stringify(r,(_,v)=>typeof v==='string' && Object.hasOwn(en,v)?en[v]:v);
         const status={supported:'已适配 supported',limited:'受限 limited',missing:'待适配 gap gaps',unknown:'待核实 unverified'}[r.cuda];
         const search=(JSON.stringify(r)+' '+translated+(status?' CUDA '+status:'')).toLowerCase();
         return terms.every(t=>search.includes(t));
       });
       for(const row of matches.slice(0,3)){
         const link=document.createElement('a');
         link.className='accent';
         const title=l(row.title,en[row.title]||row.title);
         link.textContent=sections[section]+' · '+title+' →';
         const params=row.id?{task:row.id}:['models','operators'].includes(section)?{item:row.title}:{q:title};
         link.href=site+'#'+section+'?'+new URLSearchParams(params);
         const line=document.createElement('div');
         line.className='aa-links';
         line.append(link);
         results.push(line);
       }
     }
     if(['cuda 待适配','待适配','cuda gaps','cuda gap','missing'].includes(q.toLowerCase())){
       const links=document.createElement('div');
       links.className='aa-links';
       for(const section of ['tasks','models','operators','projects']){
         const link=document.createElement('a');
         link.className='accent';
         link.textContent={tasks:l('全部待适配任务','All CUDA gaps'),models:l('模型','Models'),operators:l('算子','Operators'),projects:l('仓库','Repositories')}[section]+' →';
         link.href=site+'#'+section+'?cuda=missing';
         links.append(link);
       }
       results.unshift(links);
     }
     out.replaceChildren(...results.slice(0,8));
     if(!results.length)out.textContent=l('没有匹配项，请换个关键词。','No matches. Try another keyword.');
   }catch{
     if(id===searchId)out.textContent=l('暂时无法读取索引，请稍后重试。','Index unavailable. Please retry.');
   }
 };
 all('[data-example]').forEach(b=>b.onclick=()=>{query.value=b.textContent;el('#labForm').requestSubmit()});
 el('#labEstimate').onclick=()=>{
   const input=window.prompt(l('模型总参数量（单位 B，按 BF16 估算权重下限）','Number of parameters in billions, for BF16 weights'));
   if(input===null)return;
   searchId++;
   const n=Number(input);
   out.textContent=n>0&&n<1e6?'BF16 ≈ '+(n*2e9/2**30).toFixed(1)+' GiB'+l('，不含激活、KV 缓存与运行开销。',' excluding activations, KV cache and runtime overhead.'):l('请输入有效的参数量。','Enter a valid parameter count.');
 };

})();
const icons={
 github:'M9 21v-3c-4 1-4-2-6-2m12 5v-3.5c0-1-.2-1.6-.8-2.1 3-.4 6-1.5 6-6 0-1.3-.5-2.4-1.3-3.2.2-.8.4-2-.2-3.2-1.3 0-2.8.8-3.6 1.4a13 13 0 0 0-6.2 0C8 3.8 6.6 3 5.3 3c-.6 1.2-.4 2.4-.2 3.2A4.5 4.5 0 0 0 4 9.4c0 4.5 3 5.6 6 6-.6.5-1 1.4-1 2.6',
 copy:'M9 8h11v13H9z M5 16H3V3h11v2',arrow:'M4 12h15m-6-6 6 6-6 6',down:'M6 9l6 6 6-6',out:'M5 19 19 5M6 5h13v13',
};
function icon(k){return '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(i=>{i.innerHTML=icon(i.dataset.i)});

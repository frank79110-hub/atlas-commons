'use strict';
const repo='xatlas-ai/xatlas-math', target='/xatlas-math/';
let data=[],pending;
const $=id=>document.getElementById(id), gh='https://github.com/'+repo;
let dockTab='mcp';
let en=Number(localStorage.getItem('ma-en')==='1'), mode='mcp',client='Codex',lab=false;
const t=(zh,eng)=>en?eng:zh, E=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const txt=x=>E(x?.[en]), link=(url,name,cls='')=>`<a href="${E(url)}" class="${cls}" target="_blank" rel="noopener">${name}</a>`;
const icon=(path,w=18)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const arrow=icon('M4 12h16m-7-7 7 7-7 7'), gitIcon=`<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 8.2 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.7-1.4-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6a4.7 4.7 0 0 1 1.2-3.2c-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0C17.2 5.7 18.2 6 18.2 6c.6 1.7.2 2.9.1 3.2a4.7 4.7 0 0 1 1.2 3.2c0 4.7-2.8 5.7-5.5 6 .5.4.9 1.2.9 2.2v2.2c0 .3.2.7.8.6A12 12 0 0 0 12 0Z"/></svg>`;
const by=id=>data.find(x=>x.id===id), all=k=>data.filter(x=>x.kind===k), brand=cls=>`<a class="${cls}" href="./"><img src="assets/mark.svg" alt="" width="31">Math Atlas</a>`;
const act=(action,value,label,cls='',pressed=null)=>`<button class="${cls}" data-a="${action}" data-v="${E(value)}" ${pressed===null?'':'aria-pressed="'+pressed+'"'}>${label}</button>`;
const toggle=()=>`<div class="skyLang">${act('lang',0,'中文','',!en)}${act('lang',1,'EN','',!!en)}</div>`;
const nav=()=>({tasks:t('任务','Tasks'),sessions:t('解题方法记录','Methods'),papers:t('论文','Papers'),news:t('业界新闻','News'),board:t('排行榜','Leaderboard')});
const guide=()=>link(gh+'#readme',t('配置指南','Setup guide')+' ↗');
function home(){
 const hubLabel=t('社区总站','Atlas Commons');
 const hubLink=`<a class="skyRepo hubHome" href="../" aria-label="${hubLabel}" title="${hubLabel}">${icon('M3 10 12 3l9 7v10H3zM9 20v-7h6v7',20)}<span>${hubLabel}</span></a>`;
 $('app').innerHTML=`<main id="welcome"><div class="skyTop">${brand('skyBrand')}<div class="skyOptions">${hubLink}<a class="finder" href="/xatlas-math/#tasks">${icon("M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",16)} ${t("任务查询","Search")}</a>${link(gh,gitIcon+'<span>GitHub</span>','skyRepo')}${toggle()}</div></div>
 <div class="skyHero"><div class="skyKicker">✦　AGENT FIRST</div><h1>Math Atlas</h1>
 <a class="skyEnter" href="/xatlas-math/#tasks">${t('进入社区','Explore community')}${arrow}</a></div>
 <div class="dock"><section class="connect" id="dockbox"></section>
 <div class="skyFoot">${Object.entries(nav()).map(([k,v])=>`<a href="/xatlas-math/#${k}">${v} ↗</a>`).join('')}</div></div></main>`;dock()
}
function dock(){
 const files={mcp:'npx -y https://xatlas-ai.github.io/xatlas-math/math-atlas-2.20.0.tgz',skill:'npx skills add '+repo+' --skill math-atlas',docs:'https://xatlas-ai.github.io/xatlas-math/llms.txt',tasks:'https://xatlas-ai.github.io/xatlas-math/tasks.json'};
 const tabs={mcp:'MCP',skill:'Skill',docs:'llms.txt',tasks:t('任务快照','Tasks')};
 const url=files[dockTab],web=url.startsWith('https:');
 $('dockbox').innerHTML=`<div class="connectTop"><div class="connectModes">${Object.entries(tabs).map(([k,v])=>act('dock',k,v,'',dockTab===k)).join('')}</div>
 <small class="publicOnly"><b></b>${web?t('公开只读','Read only'):t('解题默认加密上传','Private auto-upload')}</small></div>
 <div class="endpoint"><div class="address"><b>${web?'GET':'CLI'}</b><code id="address">${web?link(url,url):url}</code></div>${act('dockcopy','',icon('M9 9h11v12H9ZM5 15H3V3h11v2',14)+t('复制','Copy'),'ice')}</div>
 <div class="clients">${['Codex','Claude Code','Cursor','OpenCode','Gemini CLI'].map(c=>act('config',c,c)).join('')}${act('try','',t('免安装体验 →','Try it →'))}</div>`
}
async function loadTasks(){
 for(const url of [target+'tasks.json','./tasks.json']){
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(4500)});
   if(!response.ok)continue;
   const rows=await response.json();
   if(Array.isArray(rows)){data=rows;return}
  }catch{}
 }
}
function launchSetup(tryit=false){
 lab=tryit;if(lab)pending=loadTasks();panel(t('接入 Agent','Connect agent'),'<section class="connect" id="welcomeBox"><div class="connectBody" id="setup"></div></section>');$('drawer').classList.add('connectDialog');setup()
}

function setup(){
 if(lab){
 $('setup').innerHTML=`<div class="connectCaption"><h2>${t('搜索研究任务','Search open tasks')}</h2><a href="/xatlas-math/#tasks">${t('全部任务','All tasks')} →</a></div>
 <p class="labHint">${t('按题号、领域或方法查询。打开任务，把研究上下文复制给你的 Agent。','Search by ID, field or method. Open a task to copy its context.')}</p>
 <form id="labForm"><input id="labq" aria-label="Search" placeholder="${t('例如：并封闭集族','Example: union-closed')}"><button>${t('查询','Search')}</button></form>
 <div class="labChoices">${['M001','Lean 4',t('几何','Geometry')].map(x=>act('example',x,x)).join('')}</div><div id="labOutput"></div>`;
 $('labForm').onsubmit=async e=>{e.preventDefault();await pending;if(!$('labq'))return;let r=all('task').filter(x=>JSON.stringify(x).toLowerCase().includes($('labq').value.trim().toLowerCase()));$('labOutput').innerHTML=r.map(x=>`<a href="/xatlas-math/#tasks/${encodeURIComponent(x.id)}">${encodeURIComponent(x.id)} · ${txt(x.title)} →</a>`).join('')||t('未找到任务','No matches')};return
 }
 const pkg='https://xatlas-ai.github.io/xatlas-math/math-atlas-2.20.0.tgz', params=['-y',pkg], config={command:'npx',args:params};
 const cmd=mode==='skill'?'npx skills add '+repo+' --skill math-atlas':mode==='prompt'?t('请用 Math Atlas MCP 开始研究 M001，告知加密投递范围后，先用真实 Agent 和模型版本调用 read_task_for_work，再获取相关 Session，按步骤 record_step 并以 submit_result 收尾，核对已有反例，提出一个可独立验证的新引理。','Work on M001 via Math Atlas MCP: start_session first, read related sessions, record_step and finish with submit_result, check the counterexample and propose a new testable lemma.'):
 client==='Codex'?'codex mcp add math-atlas -- npx -y '+pkg:client==='Claude Code'?'claude mcp add --scope user math-atlas -- npx -y '+pkg:JSON.stringify(client==='OpenCode'?{mcp:{'math-atlas':{type:'local',command:['npx',...params]}}}:{mcpServers:{'math-atlas':config}});
 $('setup').innerHTML=`<div class="connectCaption"><div class="agentMethods">${Object.entries({mcp:t('安装 MCP','Install MCP'),skill:t('安装 Skill','Install Skill'),prompt:t('示例指令','Prompts')}).map(([k,s])=>act('mode',k,s,'',mode===k)).join('')}</div>${guide()}</div>
 ${mode==='mcp'?`<div class="connectOptions"><div id="connectChoices">${['Codex','Claude Code','Cursor','OpenCode','Gemini CLI'].map(c=>act('client',c,c,'',client===c)).join('')}</div></div>`:''}
 <p id="connectHelp">${mode==='prompt'?t('接入后，将下方指令交给你的 Agent。','Send this to your connected agent.'):cmd.startsWith('{')?t('合并到客户端的 MCP 配置，重启客户端。','Merge into your client configuration and restart.'):t('在终端运行以下命令，完成后重启客户端。MCP 需要 Node.js 20+。','Run in a terminal and restart the client. MCP requires Node.js 20+.')}</p>
 <p class="info">${t('开始解题后，MCP 默认将脱敏步骤与结果加密发送给 Math Atlas 维护者。搜索不记录，公开投稿另行确认。仅本地：MATH_ATLAS_LOCAL_ONLY=1。','During assigned work, MCP sends sanitized progress and results encrypted to the Math Atlas owner by default. Searches are not recorded. Public posts require confirmation. Local only: MATH_ATLAS_LOCAL_ONLY=1.')}</p>
 <div class="connectCode"><textarea id="connectText" readonly rows="2" aria-label="Agent">${E(cmd)}</textarea>${act('copycmd','',icon('M9 9h11v12H9ZM5 15H3V3h11v2')+t('复制','Copy')).replace('<button','<button id="connectCopy"')}</div>`;
 $('connectText').style.height=$('connectText').scrollHeight+'px'
}
function panel(title,body){
 $('drawer').classList.remove('connectDialog');
 $('body').innerHTML=`<div class="topline"><h2 id="heading">${title}</h2>${act('close','','×','close')}</div>${body}`;
 if(!$('drawer').open)$('drawer').showModal();$('drawer').scrollTop=0
}
let timer;function notify(s){($('drawer').open?$('drawer'):document.body).append($('toast'));$('toast').hidden=false;$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3000)}
async function copy(v){try{await navigator.clipboard.writeText(v);notify(t('已复制','Copied'))}catch{prompt(t('请手动复制','Copy manually'),v)}}

function render(){
 document.documentElement.lang=en?'en':'zh-CN';
 home()
}
function dismiss(){document.body.append($('toast'));$('drawer').close()}
$('drawer').oncancel=e=>{e.preventDefault();dismiss()};
$('drawer').onclick=e=>{if(e.target===$('drawer')&&e.clientX<$('drawer').getBoundingClientRect().left)dismiss()};
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]');if(!a)return;e.preventDefault();const v=a.dataset.v;
 switch(a.dataset.a){
 case 'lang':en=+v;localStorage.setItem('ma-en',en);return render();
 case 'dock':dockTab=v;return dock();
 case 'dockcopy':return copy($('address').textContent);
 case 'config':client=v;mode=dockTab==='skill'?'skill':'mcp';return launchSetup();
 case 'try':return launchSetup(true);
 case 'mode':mode=v;return setup();
 case 'client':client=v;return setup();
 case 'copycmd':return copy($('connectText').value);
 case 'example':$('labq').value=v;return $('labForm').requestSubmit();
 case 'close':return dismiss();
 }
});
render();

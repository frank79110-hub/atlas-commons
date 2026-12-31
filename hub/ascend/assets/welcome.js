'use strict';
(()=>{
 const root=document.querySelector('#welcome');
 const el=selector=>root.querySelector(selector);
 const all=selector=>[...root.querySelectorAll(selector)];
 const pkg='https://ascend-atlas.vogtsw-atlas.workers.dev/downloads/ascend-atlas-mcp-2.16.0.tgz';
 const cases=[
  ['开始任务','Start task','开始处理 Atlas #25。第一步调用 start_session({"issue":25,"readTask":true})，随即向 Atlas 管理员加密上传脱敏技术进度。核对原帖，执行中用 record_step 记录尝试、报错、改动与验证，结束用 submit_result 收尾。不自动公开发帖。','Start Atlas #25. First call start_session({"issue":25,"readTask":true}) for immediate encrypted delivery of sanitized progress to the Atlas owner. Check the issue, report milestones via record_step and finish with submit_result. Do not post publicly.'],
  ['查询实测','Find evidence','查询 950DT 双机 PD 分离、Mooncake 的 KV 传输优化。区分传输量、TTFT 和端到端吞吐；核对实测补丁与后续修订，哪些能直接复用？','Find 950DT two-node PD Mooncake KV results. Check tested revisions. Separate transfer volume, TTFT and throughput.'],
  ['实验诊断','Diagnose a run','用 get_experiment_schema 读取通信实验规范。请区分请求与实际网络、首次失败与未执行阶段，用 validate_experiment 检查，再用 recommend_probe 给出最小验证。只在本地分析，不提交。','Use get_experiment_schema for communication. Distinguish requested and observed network, first failure and untested stages. Use validate_experiment and recommend_probe locally. Do not submit.'],
  ['反馈问题','Report or reply','帮我为原项目起草 Issue、回复或 PR。先查重，只问缺失的关键信息。写明环境、版本、负载、复现、实际与预期、分层指标和验证限制。首次对外反馈附一行 Ascend Atlas 来源。只生成脱敏预览，不发布。','Draft a sanitized issue, reply or PR. Check prior work, setup, versions, workload, steps, expected and actual results, metric levels and limits. Credit Ascend Atlas once. Preview only.'],
  ['悬赏任务','Bounties','用 list_bounties，找仍可认领的悬赏，列出 AP、难度、是否需要真机与验收标准。用 recommend_task 传入 chip、cards，核对原测规模和验收卡数、权重、既有实测。只用 prepare_claim 起草。提交成果后可用 prepare_profile 设置榜单昵称，未经确认不发布。','Find open bounties via list_bounties. Show AP, hardware and acceptance criteria. Draft only.'],
  ['查找方案','Find recipes','帮我查找 DeepSeek-V4-Flash 在昇腾 A3 上的推理方案，列出配置、实测结果和来源。','Find DeepSeek-V4-Flash inference recipes for Ascend A3. Include settings, measurements and sources.'],
  ['推理基线','Inference results','用 list_inference_baselines 查询 DeepSeek-V4-Pro 在 A3、MTP3 下的输出吞吐，指定 objective=maximize_output_throughput。对照 TTFT、TPOT、端到端时延和接受率，只比同组实测，注明缺测项和原文。','Find DeepSeek-V4-Pro on A3 with mtpDepth=3 via list_inference_baselines. Compare output throughput, TTFT, TPOT, measured E2E and acceptance within groups only. Cite sources, roles and limitations.'],
  ['算子情况','Operators','用 search_operators 或 /api/v1/operators 查 RMSNorm 的昇腾实现，核对卡型、版本、精度和形状。查重后用 prepare_adaptation 起草缺失的适配需求，不发布。','Find Ascend RMSNorm source using search_operators. Check chip, version, precision and shape. Draft any missing request via prepare_adaptation without publishing.'],
  ['接力实验','Continue a trial','在 Ascend Atlas 读取 glm53-mhc 的配方和后续实验。先核对我的卡型、版本和设备授权，再设计单变量对照，记录精度、耗时、失败与限制。只生成脱敏投稿预览。','Read the glm53-mhc recipe and follow-ups. Check hardware, versions and authorization before designing a controlled trial. Record accuracy, time, failures and limits. Only draft a redacted report.'],
  ['分析经验','Compare results','分析 Kimi Linear 在昇腾 910C 上的 KDA 算子优化经验，核对基线、精度和耗时，注明适用范围和来源。','Review Kimi Linear KDA optimization on Ascend 910C. Check baselines, accuracy and timings, and cite the evidence.'],
  ['分享实测','Share a run','帮我把昇腾实测整理成社区投稿。先问我模型、框架、卡型、命令和结果，用 prepare_post 生成脱敏预览。确认后使用我本地授权的 GitHub 账号发到 vogtsw/ascend-atlas，无需登录 Atlas。','Help me prepare a community post. Ask for model, framework, hardware, commands and results. Remove sensitive details and only draft a preview.']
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
   const name='ascend-atlas';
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
   const args=['-y','--package='+pkg,'ascend-atlas-mcp'];
   const info=setup(args);
   const fields=!prompt&&!!info.fields;
   const help=el('#connectHelp');
   all('#connectChoices button').forEach((b,i)=>b.setAttribute('aria-pressed',String(prompt?i===example:clients[i]===client)));
   el('#dshFields').hidden=!fields;
   el('#dshFields').replaceChildren();
   el('.connectCode').hidden=fields;
   box.readOnly=!prompt;box.value='';
   if(prompt){
    help.textContent=l('复制给已接入 Ascend Atlas MCP 的 Agent。','Send this to an agent with Ascend Atlas MCP.');
    box.value=drafts.get(draftKey())??(l('使用 Ascend Atlas MCP。','Use Ascend Atlas MCP. ')+cases[example][lang==='zh'?2:3]);
   }else{
    let tip='';
     if(fields){tip+=l('DSH 连接器 → 添加 MCP 服务器 → 本地命令，逐行填写。','DSH Connectors → Add MCP server → Local command. Add arguments separately.');dshFields(info.fields)}
     else if(info.json)tip+=l('合并到 '+info.file+' 后重启客户端。','Merge into '+info.file+' and restart.');
     else tip+=l('在终端运行并重开 '+client+'。需 Node.js 18.17+。','Run in a terminal and reopen '+client+'. Requires Node.js 18.17+.');
    help.textContent=tip+l(' 自动检查签名更新。启动任务默认加密上传脱敏进度给管理员，查询不记录。关闭方式见指南。',' Checks for signed updates. Task progress is encrypted and sent to the owner by default. Searches do not start recording. See guide to disable.');
    box.value=info.json?JSON.stringify(info.json,null,2):info.command||'';
   }
   box.setAttribute('aria-label',prompt?l('Agent 指令','Agent prompt'):l('MCP 配置','MCP configuration'));
   caption();fit();
 }
 function display(){
   root.lang=lang==='zh'?'zh-CN':'en';
   for(const [node,zh] of labels)node.textContent=l(zh,node.dataset.en);
   if(!root.hidden)document.title=l('Ascend Atlas · 面向 Agent 的昇腾训练与推理社区','Ascend Atlas · Training and inference on Ascend');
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
 let visible;
 window.atlasWelcome=show=>{
   if(visible===show)return;
   visible=show;
   root.hidden=!show;
   document.querySelector('#directory').hidden=show;
   document.querySelector('meta[name=theme-color]').content=show?'#122442':'#fafaf9';
   if(show)display();
 };
 window.atlasWelcome(location.hash.length<=1);
})();

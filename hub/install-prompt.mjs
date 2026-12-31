// Both verified welcome scripts use the same local stdio launcher and copy control.
// Reuse each site's actual argv so prompts and manual setup don't drift.
export function installPrompt(js) {
  const ascend = js.includes("'ascend-atlas-mcp'")
  const track = ascend ? 'ascend' : 'cuda'
  const name = track + '-atlas'
  const node = ascend ? '18.17+' : '22+'
  const probe = ascend ? 'search_frameworks' : 'search_projects'
  const guide = 'https://xatlas-ai.github.io/atlas-commons/infra/' + track + '/guide.html'
  function change(from, to) {
    if (!js.includes(from)) throw Error('Review MCP setup integration: ' + from)
    js = js.replace(from, () => to)
  }
  change('const drafts=new Map();', `const drafts=new Map();
 const manualButton=document.createElement('button');
 manualButton.type='button';
 manualButton.id='manualSetup';
 el('#examples').before(manualButton);
 let manual=false;
 manualButton.onclick=()=>{manual=!manual;display()};
 function installText(args){
   const cmd='npx '+args.join(' ');
   return l(
     '请为当前客户端配置本地 MCP 服务 ${name}（stdio，Node.js ${node}）。先检查配置，保留其他服务，避免重复添加。启动命令如下。\\n'+cmd+
     '\\n用 ${probe} 搜索 vLLM 验证连接，不启动任务。若需重启或手动设置，请告诉我下一步。指南：${guide}',
     'Configure the local MCP server ${name} for this client (stdio, Node.js ${node}). Preserve other servers and avoid duplicates. Use this launch command.\\n'+cmd+
     '\\nVerify by searching for vLLM with ${probe}. Do not start a task. If a restart or manual setup is needed, explain the next step. Guide: ${guide}');
 }`)
  change("textContent=prompt?l('复制指令'", "textContent=!manual&&!prompt?l('复制提示词','Copy prompt'):prompt?l('复制指令'")
  change("const info=setup(args);", "const info=manual?setup(args):{};")
  change("let tip='';", `if(!manual){
      help.textContent=l('复制下方提示词，发给你的 Agent。${ascend?'查询不记录，开始任务后默认加密上传脱敏进度。':''}',
        'Copy the prompt and send it to your agent.${ascend?' Queries do not start recording. Starting a task sends encrypted, sanitized progress by default.':''}');
      box.value=installText(args);
      box.setAttribute('aria-label',l('安装提示词','Installation prompt'));
      caption();fit();return;
    }
    let tip='';`)
  change("choices.classList.toggle('clients',!prompt);", `manualButton.hidden=prompt;
   manualButton.textContent=manual?l('让 Agent 安装','Agent setup'):l('手动配置','Manual setup');
   el('#connectSetup h2').textContent=prompt?l('示例指令','Examples'):manual?l('选择客户端','Choose a client'):l('让 Agent 安装','Let your agent install MCP');
   el('.connectOptions').hidden=!manual&&!prompt;
   choices.classList.toggle('clients',!prompt);`)
  return js
}

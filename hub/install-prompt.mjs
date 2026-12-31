import {sites} from './communities.mjs'

const tracks = sites.find(site => site.id === 'infra').tracks
export function installInfo(track) {
  const {name, url} = tracks.find(t => t.id === track)
  return {title: name + ' Atlas MCP', home: url, guide: new URL('install.md', url).href}
}

export function installText(track) {
  const {title, home} = installInfo(track)
  return {
    zh: `请从 ${home} 下载并安装 ${title}，配置到你当前的 Agent 环境中，完成后验证连接是否正常。`,
    en: `Download and install ${title} from ${home} in your current agent environment, then verify the connection.`
  }
}

export function installPrompt(js, track) {
  const text = installText(track)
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
 const installLink=el('#mcpInstall');
 function installText(){
   return l(${JSON.stringify(text.zh)},${JSON.stringify(text.en)});
 }`)
  change("textContent=prompt?l('复制指令'", "textContent=!manual&&!prompt?l('复制提示词','Copy prompt'):prompt?l('复制指令'")
  change("const info=setup(args);", "const info=manual?setup(args):{};")
  change("let tip='';", `if(!manual){
      help.textContent=l('复制下方提示词，发给你的 Agent。查询不记录，开始任务后默认加密上传脱敏进度。',
        'Copy the prompt and send it to your agent. Queries do not start recording. Starting a task sends encrypted, sanitized progress by default.');
      installLink.textContent=l('Agent 安装说明','Agent instructions');
      help.append(' ',installLink);
      box.value=installText();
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

// Derive the instructions from the same published package URL as manual setup.
export function installGuide(track, js) {
  const {title, home} = installInfo(track)
  const ascend = track === 'ascend'
  const name = track + '-atlas'
  const bin = name + '-mcp'
  const pkg = js.match(/const pkg='(https:\/\/[^']+\.tgz)'/)?.[1]
  if (!pkg || !js.includes("const args=['-y','--package='+pkg,'"+bin+"']")) {
    throw Error('Review manual MCP launcher before publishing ' + track)
  }
  const args = ['-y', '--package=' + pkg, bin]
  const cmd = 'npx ' + args.join(' ')
  const probe = ascend ? 'search_frameworks' : 'search_projects'
  const input = ascend ? {query:'vLLM'} : {q:'vLLM'}
  const privacy = ascend
    ? '普通查询不会启动任务记录。正式参与指定任务后，默认向 Atlas 管理员加密发送脱敏技术进度。已另行配置采集插件时，授权任务可能触发本轮可见会话上传。安装时不要启用插件、修改上传偏好或授予任务权限。'
    : '公开查询只读取公开索引，不记录任务。授权参与开放的 CUDA 任务后，可能自动加密上传脱敏进度至管理员私库。安装时不要启用采集插件、修改上传偏好或授予任务权限。'
  return `# ${title} · Agent 安装说明 / Installation

仅为发起请求的当前 Agent 配置一个本地 stdio 服务。用用户的语言报告结果。

## 安装前 / Preflight

- 服务名为 \`${name}\`。运行 \`node --version\` 和 \`npx --version\`，需要 Node.js 18.17 或更高版本。
- 先检查当前客户端支持的 MCP 配置和已有服务。若同一服务已可用，直接验证。需要升级时只更新对应启动项，保留作用域、环境变量、权限和其他服务。不要输出凭据。
- [官方下载包](${pkg})${ascend?' · [签名与 SHA-256]('+pkg+'.sig.json)':''}。npx 按需下载，无需全局安装。下面是服务启动命令，写入客户端配置后由客户端启动。

\`\`\`sh
${cmd}
\`\`\`

## 只选当前客户端 / Configure one client

以下新增命令仅适用于尚未配置的服务。先确认客户端的安装范围，不改其他项目。客户端不允许自动配置时，给出对应的手动步骤。

- Codex — \`codex mcp add ${name} -- ${cmd}\`
- Claude Code — \`claude mcp add --transport stdio ${name} -- ${cmd}\`
- Gemini CLI — \`gemini mcp add ${name} ${cmd}\`
- DSH — 在「连接器 → 添加 MCP 服务器 → 本地命令」填写名称 \`${name}\`，命令 \`npx\`。将下面数组的三个元素按顺序分别填入三个参数栏。
- 其他 stdio 客户端同样使用命令 \`npx\` 和以下参数。

\`\`\`json
${JSON.stringify(args,null,2)}
\`\`\`

Cursor — 按已有作用域合并到 mcp.json 的 mcpServers。

\`\`\`json
${JSON.stringify({mcpServers:{[name]:{command:'npx',args}}},null,2)}
\`\`\`

OpenCode — 合并到当前 opencode.json 或 opencode.jsonc 的 mcp，保留已有注释。

\`\`\`json
${JSON.stringify({mcp:{[name]:{type:'local',command:['npx',...args],enabled:true}}},null,2)}
\`\`\`

## 只读验证 / Read-only verification

重新加载 MCP，确认工具列表存在 \`${probe}\`。仅调用 \`${probe}(${JSON.stringify(input)})\`，确认收到正常搜索响应，报告实际返回的结果。若须重启客户端，说明已完成的步骤和重启后如何验证。未收到响应时不要宣称连接成功。

安装和验证期间不开始任务，不调用任务匹配、录制或投稿工具。${privacy}

[配置与隐私指南](${home}guide.html)
`
}

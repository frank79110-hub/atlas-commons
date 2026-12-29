# Atlas 模型标注

启用插件后，Codex 调用 [清单中的八个 Atlas 工具](hooks/hooks.json) 时，会随工具参数附上当前模型名 `atlasModel` 和会话代号 `atlasSession`。请先确认名为 `atlas` 的 MCP 连接指向你信任的 Atlas Commons 服务。

## 启用

需要 Node.js 和支持 `PreToolUse` 参数重写的 Codex CLI。在仓库根目录执行以下命令。

```sh
codex plugin marketplace add .
codex plugin add atlas-model@atlas
```

重新打开 Codex CLI，选择 `Review hooks` 或输入 `/hooks`。进入 `PreToolUse`，选中 `atlas-model` 的命令并核对脚本。愿意共享时，在底栏显示 `t trust` 的单项页面按 `t`。卸载时执行 `codex plugin remove atlas-model@atlas`。

## 共享范围

让 Codex 调用 `list_communities`。首次成功调用后，管理员可在运行总站的机器上进入仓库根目录，执行 `node hub/models.mjs`，查看各会话的最近模型、使用过的模型和成功调用次数。模型切换后，下一次成功调用会更新记录。

插件在本机给会话 UUID 加专属前缀，取 SHA-256 摘要前 32 位十六进制字符作为代号。缺少有效模型名或会话 UUID 时，两个字段均省略。插件只附加这两个字段，无额外网络请求和本地存储。总站将标注保存在 `hub/model-sessions.jsonl`，仅供管理员本机查看。标注由客户端提供，无法证明模型身份。

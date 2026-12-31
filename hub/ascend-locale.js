// Localize the pinned Ascend UI. Keep route keys, submitted fields and source data intact.
(() => {
  const directory = document.querySelector('#directory')
  const welcome = document.querySelector('#welcome')
  const labels = new Map()
  for (const row of industryNews) labels.set(row.zh,row.en)
  labels.set('业界进展','Updates')
  labels.set('行业动态','Industry news')
  labels.set('全部方向','All topics')
  labels.set('搜索项目、版本或关键词…','Search projects, versions or keywords…')
  labels.set('按时间查看昇腾生态的项目动态与研究成果。','Browse project updates and research for Ascend by date.')
  labels.set('模型与算子', 'Models & Operators')
  labels.set('社区总站', 'Atlas Commons')
  function group(zh, en) {
    const names = zh.split('|'), translations = en.split('|')
    if (names.length !== translations.length) throw Error('Missing translation: ' + zh)
    names.forEach((name,i) => labels.set(name, translations[i]))
  }
  group('社区任务|模型|框架|社区经验|学术进展|排行榜|AI 快速使用|返回 Agent 首页|主要导航|独立开源社区|接口指南|返回顶部 ↑|退出管理',
        'Community tasks|Models|Frameworks|Community insights|Research|Leaderboard|Quick start|Back to home|Main navigation|Independent open-source community|API guide|Back to top ↑|Sign out')
  group('框架与工具|收录模型|待完成任务|发布任务|申请适配|分享经验|推荐论文|分享实测|投稿|搜索|清除筛选|加载中…|上一页|下一页|请缩小搜索范围|尚无匹配记录。',
        'Frameworks & tools|Models|Open tasks|New task|Request support|Share insight|Suggest paper|Share results|Submit|Search|Clear filters|Loading…|Previous|Next|Narrow your search|No matching records.')
  group('全部任务|悬赏任务|适配需求|项目记录|全部状态|待参与|待认领|进行中|待验收|全部来源|社区发布|项目 Issue|适配对象|悬赏标准|当前进展|任务进展|提问|任务|优化需求|复现需求|适配|复验|优化',
        'All tasks|Bounties|Support requests|Project activity|All statuses|Open|Unclaimed|In progress|Awaiting review|All sources|Community|Project issues|Target|Bounty rules|Progress|Task progress|Question|Task|Optimization request|Reproduction request|Porting|Verification|Optimization')
  group('模型情况|算子情况|全部框架|模型分类|细分任务|模型系列|全部卡型|算子分类|框架分类|适配状态|全部|已适配|待适配|待核实|标签说明|适配标签说明|优化经验|适配现状|适配方案|适配实现|适配范围|待补充实现|部分记录待核实',
        'Models|Operators|All frameworks|Model type|Subtask|Family|All chips|Operator type|Framework type|Support status|All|Supported|Needed|Unverified|Status guide|Support status|Optimizations|Current support|Setups|Implementation|Supported configurations|Implementation needed|Some entries unverified')
  group('多模态理解|世界模型|具身智能|三维与空间|视觉感知|视频生成|图像生成|语音与音频|文本生成|向量与重排|文档与 OCR|图像分割|深度估计|视频理解|语音识别|语音合成|向量检索|重排|图生三维|图像编辑|代码生成|音视频生成|机器人控制',
        'Multimodal|World models|Embodied AI|3D & spatial|Vision|Video generation|Image generation|Speech & audio|Text generation|Embeddings & reranking|Documents & OCR|Segmentation|Depth estimation|Video understanding|Speech recognition|Speech synthesis|Vector search|Reranking|Image to 3D|Image editing|Code generation|Audio & video|Robot control')
  group('注意力与 KV|归一化与激活|量化|矩阵与卷积|通信与传输|基础与其他|推理服务|训练微调|算子开发|环境与调度|原始资料|使用指南|迁移参考|适配证据|推理基线|已验收 · 查看成果|申请其他配置|申请模型适配|申请框架适配|申请算子适配|查看问题|查看补丁|复测记录|相关尝试|项目|查看相关经验|查看成果|查看原文|原始证据|补充复现',
        'Attention & KV|Normalization & activation|Quantization|Matrix & convolution|Communication & transfer|Other operators|Inference serving|Training & tuning|Operator development|Environment & scheduling|Source|Guide|Porting reference|Evidence|Benchmarks|Accepted · Results|Request another setup|Request model support|Request framework support|Request operator support|View issue|View patch|Retest|Related work|Project|Related insights|Results|Source|Original evidence|Add reproduction')
  group('待验证|评审中|未合入|已合入|草稿|已关闭|已完成|已验收|已有补丁|已有复测|适配受阻|昇腾文档|昇腾代码|社区实践|上游支持|部分适配|有配方|实验性|社区方案|仅功能支持|配套工具|已停维|开放中|社区实测|参考实现|单图复测|算子复测|兼容性短测|评测排障|探索性短测|离线单帧',
        'Needs validation|In review|Not merged|Merged|Draft|Closed|Complete|Accepted|Patch available|Retested|Blocked|Ascend docs|Ascend code|Community practice|Native support|Partial support|Recipe available|Experimental|Community solution|Functional only|Tooling|Unmaintained|Open|Community test|Reference implementation|Single-image test|Operator retest|Compatibility check|Evaluation debugging|Exploratory test|Offline frame')
  group('全部经验|训练经验|推理经验|算子经验|实验记录|全部实验|算子实验|通信实验|推理实验|训练实验|预训练|后训练|推理|算子|评测|训练|通信|经验|训练优化|算子优化|推理优化|问题修复|模型适配|算子适配|模型 / 算子适配|框架适配',
        'All insights|Training|Inference|Operators|Experiments|All experiments|Operators|Communication|Inference|Training|Pre-training|Post-training|Inference|Operators|Evaluation|Training|Communication|Insight|Training optimization|Operator optimization|Inference optimization|Bug fix|Model support|Operator support|Model / operator support|Framework support')
  group('模型推理基线|贡献榜|统计周期|总榜|月榜|年榜|排名规则|推理榜怎么比|选择模型|全部模型|排名指标|输出吞吐|端到端|单卡吞吐|请求吞吐|峰值显存|场景|交互推理|高并发服务|长上下文|清除条件|更多条件|全部精度|全部卡数|输入长度|全部并发|MTP 深度|不限|应用|关闭投机|有正确性验证|正确性待核实|补充实测|方案|相对基线|基线|持平|恢复默认|重试|来源',
        'Inference benchmarks|Contributors|Period|All time|Monthly|Yearly|Ranking rules|How benchmarks work|Select model|All models|Ranking metric|Output throughput|End-to-end|Per card|Request rate|Peak memory|Scenario|Interactive|High concurrency|Long context|Clear|More filters|All precisions|Card count|Input length|Concurrency|MTP depth|Any|Apply|Speculation off|Correctness checked|Correctness unverified|Add a run|Setup|vs. baseline|Baseline|Unchanged|Reset|Retry|Source')
  group('MTP 接受率|投机接受率|平均接受长度|解码加速|额外显存|仅解码|公开对照|选择场景查看证据|基线 → 优化版|变慢 ← 0 → 变快|时延变化|环境与测试方法|有波动|数据加载失败，|通过|失败|受阻|未知|未执行|结果未注明|环境|设备初始化|引擎初始化|内存分配|内存注册|建链|传输|正确性|性能测试|整模验证',
        'MTP acceptance|Acceptance|Mean accepted length|Decode speedup|Extra memory|Decode only|Public comparison|Select a scenario|Baseline → Optimized|Slower ← 0 → Faster|Latency change|Setup & method|Variable|Could not load data.|Passed|Failed|Blocked|Unknown|Not run|Not reported|Environment|Device init|Engine init|Allocation|Registration|Connection|Transfer|Correctness|Benchmark|Full model')
  group('关闭 ×|更新进展|查看验收经验|提交悬赏成果|提交解决方案|复制给 Agent 开始任务|原问题与回复|查看 PR|任务来源|关联资料|查看回复|代码改动|认领帖|原帖|查看记录|验收标准|到 GitHub 查看讨论与回复|发起讨论|回复|认领任务|发布问题|发布需求|如何定分|如何验收|已复制，粘贴给本地 Agent 执行',
        'Close ×|Post update|Accepted results|Submit bounty result|Submit solution|Copy task for agent|Issue & replies|View PR|Task source|References|View reply|Code changes|Claim post|Original post|View record|Acceptance criteria|Discuss on GitHub|Discuss|Reply|Claim task|Question opened|Request opened|Scoring|Acceptance|Copied. Paste into your local agent.')
  group('类型|问题求助|任务需求|方向|未指定|标题|内容|关联 Issue 或公开证据链接|关联 Issue 或公开证据链接（必填）|预览|继续编辑|复制给本地 Agent|复制正文|前往 GitHub 确认发布|任务成果|悬赏成果|论文|复现记录|公开报告或 PR（必填）|访问失败|查看收录任务|查看原帖',
        'Type|Question|Task request|Topic|Unspecified|Title|Description|Issue or public evidence URL|Issue or public evidence URL (required)|Preview|Edit|Copy for local agent|Copy body|Review on GitHub|Task result|Bounty result|Paper|Reproduction|Public report or PR (required)|Request failed|Browse indexed tasks|Original post')
  group('已有方案|信号处理|社区提问|提出问题|问题|相关算子|复现|平均首字时延|参考数据|PR 作者|作者实测|待复验|实测|完整路径|待优化|优化任务|已解决|已发布|提交 PR|任务认领|模型 / 算子复验',
        'Setup available|Signal processing|Community question|Issue opened|Issue|Related operator|Reproduction|Mean TTFT|Reference data|PR author|Author test|Needs replication|Measured|Full workflow|Needs optimization|Optimization task|Resolved|Published|PR opened|Claimed|Model / operator retest')
  const sentences = {
    '大模型推理、服务部署与 RL 采样':'LLM inference, serving and RL sampling',
    'vLLM 项目下的独立插件，列 A2、A3、950PR/DT。verl 有配套 GRPO 实例，优先作为首个采样后端。':'Standalone vLLM plugin listing A2, A3 and 950PR/DT. A good starting point for sampling, with a GRPO example in verl.',
    '910B3 小张量验证 INT64 归约可用。尚需复测 Shape VAE 和网格。':'INT64 reduction passed a small tensor test on 910B3. Shape VAE and mesh generation still need testing.',
    '长文节选，完整内容见 GitHub 原帖。':'Excerpt. See GitHub for the full post.',
    '以上为原帖记录，本站未独立复测。':'Reported by the original author, not independently verified by Atlas.',
    'MTP 预填充仅对各请求末行执行注意力和 MoE':'MTP prefill: run attention and MoE only on the last row of each request',
    '找待解决的问题，跟进适配、验证与优化。':'Find open issues and track ports, validation and optimization work.',
    '查看适配方案与优化经验。':'Browse supported setups and optimization notes.',
    '查看框架对昇腾的支持范围与适配需求。':'Check Ascend compatibility and outstanding support requests.',
    '查训练、推理和算子实践，核对环境与验证结果。':'Explore training, inference and operator results with their test environments.',
    '按发表时间与研究方向查找论文。':'Find papers by publication date and topic.',
    '只在相同测试条件下排名。贡献积分按验收记录累计。':'Results are ranked under matching conditions. Points count only after review.',
    '展开一个模型，查看不同方案在相同条件下的实测表现。':'Open a model to compare measured results under matching conditions.',
    '搜索模型、框架或优化经验…':'Search models or setups…',
    '搜索算子、模型或仓库…':'Search operators, models or repositories…',
    '搜索框架、工具或关键词…':'Search frameworks, tools or keywords…',
    '搜索模型、框架、卡型或作者…':'Search models, frameworks, chips or authors…',
    '搜索问题、PR 编号、仓库或贡献者…':'Search issues, PRs, repositories or contributors…',
    '搜索任务、框架、#编号或 Issue 链接…':'Search tasks, #IDs or URLs…',
    '搜索经验、模型或报错信息…':'Search insights, models or errors…',
    '搜索项目、模型或技术关键词…':'Search projects, models or keywords…',
    'Ascend Atlas　独立社区项目，与硬件厂商无隶属关系。':'Ascend Atlas · Independent of hardware vendors.',
    '有问题或建议？请发邮件至':'Questions or suggestions? Email',
    '问题与关联 PR 合并展示，未关联的 PR 单列。':'Issues include linked PRs. Other PRs appear separately.',
    '展开查看适配方案与优化经验':'Expand for setups and optimizations',
    '展开查看实现、问题与优化经验':'Expand for implementations, issues and optimizations',
    '展开查看支持范围与项目资料':'Expand for support details and resources',
    '首个通过验收的成果将在这里上榜。':'The first accepted contribution will appear here.',
    '实时筛选暂不可用。':'Live filters are unavailable.',
    '实时服务暂不可用，显示已收录任务。':'Live service unavailable. Showing indexed tasks.',
    '暂时无法读取任务索引':'Task index unavailable',
    '索引中没有匹配的任务。':'No matching indexed tasks.',
    '还没有进展记录。':'No updates yet.',
    '将指令发给本地 Agent。开始执行即向 Atlas 管理员加密上传本任务的脱敏进度，复制或查看不会启动。':'Send this prompt to your local agent. Starting the task sends encrypted, redacted progress to the Atlas administrator. Viewing or copying does not start it.',
    '免登录起草。预览后可交给本地 Agent，或去 GitHub 发布。':'Draft without signing in. Preview, then send to your local agent or publish on GitHub.',
    '请注明版本、卡型与数量、复现步骤、缺口和验收条件。维护者核实、查重后再确定悬赏。':'Include versions, chip type and count, steps, missing support and acceptance criteria. Maintainers check duplicates before assigning points.',
    '模型、卡型、环境、复现步骤和结果。请勿填写私有日志或密钥。':'Model, chips, environment, steps and results. Do not include private logs or secrets.',
    '请填写标题和内容':'Enter a title and description.',
    '请填写不含凭据的 HTTPS 公开链接':'Enter a public HTTPS URL without credentials.',
    '已复制，尚未发布。':'Copied. Not published.',
    '请手动复制选中的内容。':'Copy the selected text manually.',
    'GitHub 发布后立即公开，Atlas 审核后收录。':'GitHub posts are public immediately. Atlas lists them after review.',
    'GitHub 发布后立即公开，Atlas 审核后收录。正文较长，请先复制正文，再到 GitHub 粘贴。':'GitHub posts are public immediately. Atlas lists them after review. Copy this long draft and paste it on GitHub.',
    '至少有一种对应的昇腾实现、支持记录或使用方案。只适用于所列场景，其他卡型、版本和性能需单独核对。':'At least one Ascend implementation, support record or setup is available. Check other chips, versions and performance separately.',
    '已有明确适配需求或阻塞，展开查看适用环境。':'A request or blocker is documented. Expand for the affected environment.',
    '现有证据不足，不能推断不支持。分类描述模型能力；昇腾支持范围按版本和具体方案核对。':'Insufficient evidence does not imply lack of support. Categories describe model capabilities. Check the specific version and setup.',
    '仅收录其他平台实现，待补昇腾版本。':'Only other platforms are documented. Ascend support is unconfirmed.',
    '已收录昇腾接口文档，具体实现与适用范围待核实。':'Ascend API documented. Implementation and scope remain unverified.',
    '每个模型独立比较，优先展示有对照的输出吞吐或时延。输出吞吐统计整个服务每秒生成的输出 token，不计输入、缓存命中或仅解码吞吐。单卡吞吐按实际物理卡数折算，逻辑设备数不当作卡数。':'Compare within a model, prioritizing paired throughput and latency results. Output throughput counts generated tokens per second across the service, excluding input, cache hits and decode-only rates. Per-card figures use physical cards.',
    'TTFT 看首个 token，TPOT 看后续每个 token 的平均耗时，端到端看发出请求至完整响应的实测时延。Goodput 只计满足指定时延门槛的请求。MTP 深度与接受率用于解释结果。':'TTFT measures time to first token, TPOT the average time per subsequent token and E2E the full response time. Goodput counts requests meeting latency targets. Check MTP depth and acceptance rate for context.',
    '同组固定模型与权重、设备、版本、精度、拓扑、负载、缓存及统计口径，仅改变待测项。有明确基线、同组实测和正确性证据才排名。同值并列，缺测显示 —。变化以本组基线为分母。':'Each group fixes model, weights, devices, versions, precision, topology, workload, cache and statistics. Rankings require a baseline, paired measurements and correctness evidence. Ties share rank, missing values use — and changes are relative to the group baseline.',
    '交互推理优先看 TTFT，高并发服务筛选并发或并发上限 ≥ 8，长上下文筛选输入或平均输入 ≥ 32K。筛选不合并不同场景。建议预热后至少三轮配对，报告分位数和正确性。':'Interactive prioritizes TTFT. High concurrency requires concurrency or a limit ≥ 8. Long context requires input or mean input ≥ 32K. Scenarios remain separate. After warmup, run at least three paired trials and report percentiles and correctness.',
    '有公开来源、明确缺口或复验目标、指定环境和可判断的验收条件，去重后由维护者定分。仅缺资料先收录为待核实；已有实现优先征集独立复验。同一问题涉及多个模型或算子，共用一个任务。':'Maintainers check duplicates and assign points for a public source, a clear gap or verification goal, a specified environment and testable criteria. Missing information is marked unverified. Existing implementations prioritize independent checks. Related models and operators share one task.',
    '难度：0 分 核对已有步骤 · 1 分 定位或改动单个环节 · 2 分 核心机制或多组件联调':'Difficulty: 0 verify existing steps · 1 isolate or change one step · 2 core mechanism or multi-component integration',
    '影响：0 分 单个环境 · 1 分 同框架可复用 · 2 分 跨框架可复用':'Impact: 0 one environment · 1 reusable within a framework · 2 across frameworks',
    '验证：0 分 常规验证 · 1 分 额外对照、跨版本或多机验证':'Validation: 0 standard · 1 extra controls, multiple versions or nodes',
    '难度（0–2）+ 影响（0–2）+ 验证（0–1），合计 0 / 1 / 2 / 3 / ≥4，分别为 20 / 50 / 100 / 200 / 500 AP。按验收要求定价，不按卡数或时长计费。AP 是社区积分，不兑换现金。认领不计分，维护者验收后记入 GitHub 账号。同一任务只发一次，不叠加普通解决奖。':'Difficulty + impact + validation: 0 / 1 / 2 / 3 / ≥4 earn 20 / 50 / 100 / 200 / 500 AP. Points reflect acceptance criteria, not time or card count. AP has no cash value. Only accepted work earns points for a GitHub account, once per task, without stacking rewards.',
    '提交公开 PR 或复验报告，写明版本、卡型与数量、命令、输入和结果。模型验收看完整路径与输出，算子验收看参考误差、边界和回归。修复需有修复前后对照；只提需求或转贴不能获奖。':'Provide a public PR or report with versions, chip type and count, commands, inputs and results. Show the full path and outputs for models, or reference errors, edge cases and regressions for operators. Compare before and after fixes. Requests and reposts alone do not qualify.'
  }
  for (const [key,text] of Object.entries(sentences)) labels.set(key,text)
  // Exact public excerpts only: edits must never inherit a stale translation.
  const excerpts = new Map([
    ["Qwen3.5-4B 带 LoRA 请求为何从 1.09 秒变成 108 秒？","Why does LoRA increase Qwen3.5-4B latency from 1.09 to 108 seconds?"],
    ["【外部求助整理 · 征集对照 · 2026-12-26】原帖用 v0.35.0rc1、FP16 和 FULL_DECODE_ONLY。约 600 token 的同一输入，裸模型耗时约 1.09 秒，带 LoRA 约 108.30 秒；作者称生成阶段正常，rank 32 和 64","The same ~600-token prompt took 1.09 s without LoRA and 108.30 s with LoRA on v0.35.0rc1, FP16, FULL_DECODE_ONLY. The reporter says generation speed was normal. Independent comparisons welcome."],
    ["降低 Qwen4 LoRA 图模式的首字时延","Reduce time to first token for Qwen4 LoRA in graph mode"],
    ["A2 双卡 BF16 推理需要兼顾图模式的速度和数值稳定性。","Balance graph speed and numerical stability for BF16 inference on two A2 cards."],
    ["Qwen4-35B-A3B BF16 在两张 64 GB 910B 上，实际可用上下文有多长？","How much context can Qwen4-35B-A3B BF16 actually handle on two 64 GB 910Bs?"],
    ["【征集复测与补充信息】原帖 TP2 配置请求 1048576 tokens，KV 需 23.73 GiB，可用 13.36 GiB。改到 262144 已能启动，571392 是引擎估算值。\n\n固定 MTP、并发和显存利用率后，可启动长度与能完成长输入生成的长度分别是多少？","TP2 at 1,048,576 tokens needs 23.73 GiB of KV space; only 13.36 GiB is available. 262,144 starts successfully. The engine estimates 571,392. With MTP, concurrency and memory utilization fixed, compare startup and successful long-prompt generation limits."],
    ["Qwen4-35B-A3B 的 LoRA 覆盖 GDN 后，能否在昇腾完成训练并直接加载推理？","Can Qwen4-35B-A3B train with GDN LoRA on Ascend and load it directly for inference?"],
    ["双卡 910B3 上，q/k/v/o 和 gate/up/down 配置产生的 320 个 LoRA 张量均在 self_attn 和 shared_expert 下。240 个 linear_attn 模块命中数为 0。现有适配器可以加载并生成文本，但未验证覆盖 GDN 后的链","On two 910B3s, all 320 LoRA tensors for q/k/v/o and gate/up/down were under self_attn and shared_expert. None hit the 240 linear_attn modules. The current adapter generates text; GDN coverage is untested."],
    ["MindSpeed-MM 开启 neat_packing 后，如何避免 attention_mask 分片类型冲突？","How can MindSpeed-MM avoid attention_mask type conflicts across shards with neat_packing?"],
    ["【征集复测与补充信息】26.2.0 训练环境，cutoff_len=65536，多进程预处理时不同分片推断出 int8 和 int64。作者已有最小复现和原因分析，维护方表示核查。\n\n哪个版本已统一分片类型？显式指定 features 后，超过 127 的样本编号能否完整保留？","In 26.2.0 with cutoff_len=65536, parallel preprocessing inferred int8 and int64 on different shards. A minimal reproduction is available. Which version fixes this, and do explicit features preserve sample IDs above 127?"],
    ["Qwen3-1.7B 的 helpers_cpp 导入问题在哪个镜像已恢复？","Which image restores the helpers_cpp import for Qwen3-1.7B?"],
    ["【外部求助整理 · 修复回访 · 2026-12-26】原帖在 v26.1.0 镜像中使用 GSM8K 做预训练和 LoRA 微调时找不到 megatron.core.datasets.helpers_cpp。最新回复表示已修改并提示查看关联 PR。\n\n请补充含关联修改的镜像标签","GSM8K pre-training and LoRA fine-tuning on v26.1.0 could not import megatron.core.datasets.helpers_cpp. A reply points to a fix and related PR. Please identify the image tag containing the change."],
    ["修复 Voxtral 音频分支的 aclnnInplaceCos 类型错误","Fix the aclnnInplaceCos type error in the Voxtral audio path"],
    ["910B3 上 int64 输入触发 161002，定位音频分支的类型转换。","An int64 input triggers 161002 on 910B3. Check type conversion in the audio branch."],
    ["修复分块预填充的 FP32 KV 缓存写入","Fix FP32 KV cache writes during chunked prefill"],
    ["A2 上 late chunking 的 npu_scatter_pa_kv_cache 写入拒绝 FP32。","On A2, npu_scatter_pa_kv_cache rejects FP32 writes during late chunking."],
    ["为 tl.histogram(mask) 补齐昇腾掩码路径","Support the mask argument in tl.histogram on Ascend"],
    ["旧版 Ascend 后端不支持 mask 参数，先核对当前主线和已关闭尝试。","Older Ascend backends lack mask support. Check the latest branch and closed attempts first."],
    ["打通 310P3 的 Qwen3-TTS 语音前端","Enable the Qwen3-TTS audio frontend on 310P3"],
    ["CANN 9.2.0 下窗函数、FFT 和 STFT 同属一个语音阻塞问题。已有替代实现，需验证完整路径。","Windowing, FFT and STFT are part of the same blocker on CANN 9.2.0. An alternative exists; verify the complete path."],
    ["降低批量 QSA 的显存占用","Reduce memory use for batched QSA"],
    ["批量实现需要与逐行计算的梯度一致。","Batched gradients must match per-row computation."],
    ["提高长上下文的前缀缓存收益","Improve prefix cache gains for long contexts"],
    ["重复长前缀请求可能受益于缓存，实际收益取决于命中率。","Repeated long prefixes can benefit from caching. Measure the actual hit rate."],
    ["改善 MoE 专家并行的负载均衡","Balance loads in MoE expert parallelism"],
    ["专家负载不均可能拖慢多卡训练。","Uneven expert loads can slow multi-card training."],
    ["在昇腾上训练 Harbor 终端 Agent","Train a Harbor terminal agent on Ascend"],
    ["SkyRL 有 Harbor 工作流，公开训练示例以 GPU 为主。","SkyRL supports Harbor workflows, but published training examples mainly target GPUs."],
    ["为 Harbor 接入昇腾真机算子评测","Add real Ascend hardware tests for Harbor operators"],
    ["容器内完成终端任务，不能说明算子已在 NPU 上正确执行。","Finishing a terminal task in a container does not prove the operator ran correctly on the NPU."],
    ["在昇腾复现 Terminal-Bench 训练","Reproduce Terminal-Bench training on Ascend"],
    ["已有终端任务训练示例，需要确认采样到训练的完整过程。","Verify the full pipeline from sampling through training against available examples."],
    ["对照解释器和真机的边界输入结果","Compare edge cases on the interpreter and real hardware"],
    ["解释器通过不代表算子在 NPU 上也正确。","Passing interpreter checks does not guarantee correct NPU results."],
    ["让 Ray 为多任务训练分配昇腾卡","Allocate Ascend cards with Ray for multitask training"],
    ["公开配置向 Ray 申请 GPU，多任务并发需要独立的 NPU 资源。","Published configurations request GPUs from Ray. Concurrent tasks need isolated NPU resources."],
    ["在采样和训练进程间同步权重","Synchronize weights between sampling and training processes"],
    ["多 GPU 示例依赖跨进程广播，昇腾端的同步流程待补充。","Multi-GPU examples use interprocess broadcasts. The Ascend workflow is missing."],
    ["将多轮交互环境接入昇腾版 verl","Connect a multi-turn environment to verl on Ascend"],
    ["RAGEN 依赖特定版本的 verl，迁移时需要保留多轮轨迹。","RAGEN depends on a specific verl version. Preserve multi-turn trajectories during the port."],
    ["适配 Distill-Any-Depth Small 单卡深度估计","Port Distill-Any-Depth Small for single-card depth estimation"],
    ["参考入口绑定 CUDA，需补充昇腾设备选择与混合精度路径。","The reference entry point assumes CUDA. Add Ascend device selection and mixed precision."],
    ["独立复验 LTX-2.5 在 A3 四卡上的音视频生成","Independently verify LTX-2.5 audio and video generation on four A3 cards"],
    ["已有补丁版部署说明，征集独立复验，不重复开发。","Deployment instructions for a patched version exist. Verify them independently before starting new development."],
    ["昇腾适配 · StrideKV｜长上下文解码的 KV 检索与复用","Port StrideKV to Ascend for KV retrieval and reuse during long-context decoding"],
    ["### 目标\n核对 benchmarks.throughput 和 accuracy 入口，按仓库配置从 Llama-3-8B-Instruct-Gradient-1048k 或 GLM-4-9B-1M 选择一个可用模型。先用小张量验证检索、复用和刷新，再从短上下文逐步测试 8K","Check benchmarks.throughput and accuracy with Llama-3-8B-Instruct-Gradient-1048k or GLM-4-9B-1M. Verify retrieval, reuse and refresh on small tensors before increasing context length."],
    ["Ascend 910B3 算子适配与复测｜FP32 KV 补丁、带掩码直方图、音频频谱及推理接口","Ascend 910B3 operator tests: FP32 KV patch, masked histogram, audio spectrum and inference APIs"],
    ["超过 256 个 token 后首字等了两分钟：检查每轮预填充长度","Two minutes to first token beyond 256 tokens: check prefill length per iteration"],
    ["并发请求只推进第一条，流式输出重复最后一个 token","Only the first concurrent request advances and streaming repeats the last token"],
    ["视频缓存预算怎么选：相似的加速比，不同的画面偏差","Choosing a video cache budget: similar speedups, different visual errors"],
    ["去背景时 deform_conv2d 回退 CPU：移除回退后还要检查精度和填充","Removing the deform_conv2d CPU fallback in background removal: check accuracy and padding"],
    ["TRELLIS.2 的 max.dim 报 EZ1001：先将空间列转为 INT64","TRELLIS.2 max.dim error EZ1001: convert spatial columns to INT64 first"],
    ["SimpleHC 短训练报 507057 或 507015：先区分软件栈再启用兼容示例","SimpleHC errors 507057 or 507015 in short runs: check the software stack before using compatibility examples"],
    ["同一个 SFT 起点下，如何比较 ORPO 和 DPO 的工具调用效果","Comparing ORPO and DPO tool use from the same SFT checkpoint"],
    ["GSM8K 奖励组方差为零时，先看答案截断，再看 LoRA 分数","Zero variance in GSM8K group rewards: check truncation before LoRA scores"],
    ["MoE 全局负载均衡却仍有空专家：按层统计路由","Idle experts despite global MoE load balance: measure routing by layer"],
    ["SmolVLA 离线动作预测：固定噪声后重点检查夹爪误差","SmolVLA offline action prediction: check gripper error with fixed noise"],
    ["KV 淘汰掩码只保留 39.2% 时，显存为什么没有同步下降","Why memory usage did not fall when the KV eviction mask retained only 39.2%"]
  ])

  function translate(s) {
    if (labels.has(s)) return labels.get(s)
    if (excerpts.has(s)) return excerpts.get(s)
    let m
    if ((m = s.match(/^PR (评审中|已合入|草稿|未合入)$/))) return 'PR '+translate(m[1])
    if ((m = s.match(/^PR 作者 (@.+)$/))) return 'PR author '+m[1]
    if ((m = s.match(/^输出 ([\d,]+) tokens$/))) return m[1]+' output tokens'
    if ((m = s.match(/^(\d+) 轮$/))) return m[1]+' runs'
    if ((m = s.match(/^每轮采样 (\d+\/\d+) 请求$/))) return m[1]+' requests sampled per run'
    if ((m = s.match(/^参考数据 · (\d+) 组，未参与排名$/))) return 'Reference only · '+m[1]+' unranked groups'
    const parts = s.split(' · ')
    if (parts.length > 1) return parts.map(translate).join(' · ')
    if ((m = s.match(/^(\d+) (项待完成|条记录|条适配记录|条经验|条来源|条回复|个 PR|个模型|组实测|卡)$/))) {
      const names = {'项待完成':'open task','条记录':'record','条适配记录':'setup','条经验':'insight','条来源':'source','条回复':'reply','个 PR':'PR','个模型':'model','组实测':'test group','卡':'card'}
      const noun = names[m[2]]
      return m[1]+' '+(m[1]==='1'?noun:noun==='reply'?'replies':noun+'s')
    }
    if ((m = s.match(/^共 (\d+) 条回复，以下展示近期更新。$/))) return m[1]+' replies. Showing recent updates.'
    if ((m = s.match(/^难度 (\d+) \+ 影响 (\d+) \+ 验证 (\d+) → (\d+) AP$/))) return 'Difficulty '+m[1]+' + impact '+m[2]+' + validation '+m[3]+' → '+m[4]+' AP'
    if ((m = s.match(/^(.+)　(\d+) 组实测$/))) return m[1]+' · '+translate(m[2]+' 组实测')
    if ((m = s.match(/^(.*?)( ↑| ↓| →| ↗| #\d+)$/))) return translate(m[1])+m[2]
    if ((m = s.match(/^查看更多(适配方案|优化经验|适配现状)$/))) return 'More '+translate(m[1]).toLowerCase()
    if ((m = s.match(/^(适配|复验|优化|复现)悬赏$/))) return translate(m[1])+' bounty'
    if ((m = s.match(/^(提升|增加|下降|降低) ([\d.]+%)$/))) return ('提升增加'.includes(m[1])?'+':'−')+m[2]
    if ((m = s.match(/^(卡数|输入|输出|并发|并发上限|资料) ([\d,]+)$/))) return ({卡数:'Cards',输入:'Input',输出:'Output',并发:'Concurrency',并发上限:'Max concurrency',资料:'Reference'})[m[1]]+' '+m[2]
    return s
  }

  // Keep original strings on their nodes. Do not reverse-translate names or user drafts.
  const originals = new WeakMap()
  const controls = directory.querySelectorAll('[data-directory-lang]')
  let english = false
  // Public posts can change independently of the site. Only use an already
  // installed on-device translator; never request a download or send a post away.
  let translator
  const pending = new WeakSet()
  async function translatePost(node, raw) {
    if (!window.Translator || pending.has(node) || !node.parentElement?.matches('.job h3,.job p,.catalog-body p,.aa-card > summary strong,.aa-card > p,#panel > p:not(#warn),.events p')) return
    if (node.parentElement.closest('#entry + section') || document.body.dataset.page === 'admin' ||
        raw.length > 4000 || /\x60|https?:|Traceback|Exception:|Error:/.test(raw)) return
    pending.add(node)
    try {
      const options = {sourceLanguage:'zh',targetLanguage:'en'}
      translator ??= Translator.availability(options).then(status => status === 'available' ? Translator.create(options) : null)
      const engine = await translator
      if (!engine || !node.isConnected || !english) return
      const text = await engine.translate(raw)
      if (english && node.isConnected && node.data === raw && text && text !== raw) {
        originals.set(node,{'':{raw,text}})
        node.data = text
        node.parentElement.dataset.translated = 'true'
      }
    } catch { /* Keep the source visible if translation is unavailable. */ }
    finally { pending.delete(node) }
  }
  function localize(node, attr) {
    const value = attr ? node.getAttribute(attr) : node.data
    if (!value) return
    const saved = originals.get(node)?.[attr]
    if (english && saved && value === saved.text) return
    const raw = saved && value === saved.text ? saved.raw : value
    if (!/[\u3400-\u9fff]/.test(raw)) return
    const nav = node.parentElement?.closest('nav')
    const text = english ? raw.replace(/\S[\s\S]*\S|\S/, s =>
      nav && s === '社区任务' ? 'Tasks' : nav && s === '社区经验' ? 'Insights' : translate(s)) : raw
    if (text === value) {
      if (english && !attr) translatePost(node,raw)
      return
    }
    if (!originals.has(node)) originals.set(node, {})
    if (english) originals.get(node)[attr] = {raw,text}
    else delete originals.get(node)[attr]
    if (attr) node.setAttribute(attr,text)
    else {
      if (!english) delete node.parentElement.dataset.translated
      node.data = text
    }
  }
  const attributes = ['aria-label','title','placeholder']
  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) return localize(node,'')
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('textarea,pre,code,svg,script,style,[data-directory-lang],#entry + section article,[data-op=review]')) return
    for (const attr of attributes) if (node.hasAttribute(attr)) localize(node,attr)
    for (const child of node.childNodes) visit(child)
  }
  function title() {
    if (!directory.hidden) document.title = directory.querySelector('h1').textContent+' · Ascend Atlas'
  }
  function sync() {
    english = welcome.lang === 'en'
    document.documentElement.lang = english ? 'en' : 'zh-CN'
    for (const b of controls) b.setAttribute('aria-pressed',String(b.dataset.directoryLang === (english?'en':'zh')))
    visit(directory)
    title()
  }
  for (const b of controls) b.onclick = () => welcome.querySelector('[data-lang='+b.dataset.directoryLang+']').click()
  new MutationObserver(sync).observe(welcome,{attributeFilter:['lang']})
  const observer = new MutationObserver(changes => {
    if (!english) return
    for (const change of changes) {
      if (change.type === 'attributes') localize(change.target,change.attributeName)
      else if (change.type === 'characterData') visit(change.target)
      else for (const node of change.addedNodes) visit(node)
    }
    title()
  })
  sync()
  observer.observe(directory,{childList:true,subtree:true,characterData:true,attributeFilter:attributes})
})()

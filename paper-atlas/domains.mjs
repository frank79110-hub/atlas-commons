import {ascendIssue} from '../ascend-atlas.mjs'

function openTask(task) {
  return {...task, publicationType: 'unknown', author: '编辑选题', status: 'open', posts: []}
}

function fromAscendAtlas(number, task) {
  return {
    ...task, id: number, track: 'ascend', ascendIssue: number,
    paper: 'Ascend Atlas #' + number, source: ascendIssue(number)
  }
}

export const domainTasks = {
  infra: [
    fromAscendAtlas(71, {
      discipline: '算子开发', field: '性能调优',
      title: '910B2 上的 FP16 GEMM 能跑多快？',
      problem: '在单张 Ascend 910B2 上对照自定义 FP16 GEMM、torch.matmul、F.linear 与 CANN MatMul。用 4096 和 8192 阶方阵测吞吐上限，再用 Qwen4-35B-A3B 的投影形状测解码和预填充。固定 K=4096、N=2048，检查 M=60 补齐到 64 后的有效输出。先用 FP32 参考值核对误差，再按原帖要求预热，独立测 3 轮，每轮至少 100 次，报告 P50、P95 和 TFLOPS。'
    }),
    fromAscendAtlas(69, {
      discipline: '后训练', field: '模型适配',
      title: 'Qwen4 Reasoning Lab 的 GRPO 奖励与双卡推理基线',
      problem: '在昇腾 910B3 上先用 Qwen3-0.6B 做两位数加法，核对奖励函数并检查 GRPO 是否更新了参数。再用 Qwen4-35B-A3B 以 BF16、双卡 TP2 运行固定数学样本。分别记录小模型训练证据和大模型推理的样本量、正确率、输出长度、吞吐与显存，并附环境和复现命令。'
    }),
    fromAscendAtlas(68, {
      discipline: '推理', field: '模型适配',
      title: 'StrideKV 长上下文解码能否有效复用 KV？',
      problem: '优先在单张昇腾 910B3 上用小张量确认 StrideKV 的检索、复用与刷新路径，再按原帖选择模型，将上下文从短序列扩展到 8K 和 32K。与完整注意力对照，记录实际输入长度、复用与刷新次数、正确率、每个输出 token 的时延与显存。标明所用内核，并提供触发复用的证据。'
    }),
    {
      id: 1, track: 'ascend', discipline: '算子开发', field: '精度验证',
      title: '昇腾上 LayerNorm 的低精度误差有多大？',
      paper: 'Ascend/pytorch · TorchNPU',
      source: 'https://github.com/Ascend/pytorch',
      problem: '固定种子 42，生成 128×4096 的标准正态输入及波动幅度缩小到原来 1/1000 的输入。分别转为 FP16、BF16，在昇腾 NPU 上按末维执行无仿射参数的 layer_norm，eps 取 1e-5。将同一份已量化输入转到 CPU 用 FP64 复算，逐组报告最大绝对误差、均方根误差和非有限值数量。提交脚本、芯片型号及 CANN、PyTorch、torch_npu 版本。'
    },
    {
      id: 2, track: 'ascend', discipline: '图编译', field: '性能调优',
      title: 'TorchAir 图编译需要多少次推理才能回本？',
      paper: 'Ascend/torchair · TorchAir',
      source: 'https://github.com/Ascend/torchair',
      problem: '在单张昇腾 NPU 上固定 FP16 权重和 256×1024 输入，对比 PyTorch 即时执行与 TorchAir 图模式下的 Linear(1024,4096) → SiLU → Linear(4096,1024)。独立进程冷启动，记录首次推理耗时，再预热 20 次并同步计时 100 次。先核对输出误差，再用首次额外开销和稳态每次节省的中位耗时估算回本次数。稳态未提速时直接报告耗时差，附编译配置和原始计时。'
    },
    {
      id: 3, track: 'ascend', discipline: '性能分析', field: '可复现评测',
      title: '频繁读回标量会让 NPU 空闲多久？',
      paper: 'Ascend/msprof',
      source: 'https://github.com/Ascend/msprof',
      problem: '用固定的两块 1024×1024 FP16 矩阵在昇腾上重复执行乘法并取 FP32 均值。对比逐步调用 item() 与设备端收集后一次性读回 100 个标量。预热后各跑 5 轮，计时覆盖最终同步和读回，核对全部标量并报告每轮耗时。另用 msprof 各采集一轮，统计测量窗口内相邻计算核的空闲间隔与读回次数，附时间线、测量边界和运行命令。'
    },
    {
      id: 4, track: 'cuda', discipline: '内存优化', field: '性能调优',
      title: '共享内存补一列能提升转置带宽吗？',
      paper: 'NVIDIA CUDA Samples v12.4 · transpose',
      source: 'https://github.com/NVIDIA/cuda-samples/tree/v12.4/Samples/6_Performance/transpose',
      problem: '基于 transpose 样例，固定 32×8 线程块和 32×32 数据块，仅改变共享内存行宽为 32 或 33。分别转置 2048 和 4096 阶 FP32 方阵，与 CPU 逐元素核对。每组预热 10 次，用 CUDA Events 记录 100 次核耗时，按两倍矩阵字节数除以耗时计算有效带宽。提交 GPU 型号、编译参数、时间中位数和两种行宽的带宽比。'
    },
    {
      id: 5, track: 'cuda', discipline: '算子开发', field: '边界验证',
      title: 'CUDA 求和归约会漏掉尾部元素吗？',
      paper: 'NVIDIA CUDA Samples v12.4 · reduction',
      source: 'https://github.com/NVIDIA/cuda-samples/tree/v12.4/Samples/2_Concepts_and_Techniques/reduction',
      problem: '从 reduction 样例选一种支持任意长度的实现，固定每块 256 线程。输入长度取 511、512、513、1048575、1048576 和 1048577，分别测试全 1 及仅末元素为 1 的 int32 向量。将所有分块结果合并，与 CPU 整数求和精确比对。提交 12 组期望值、实测值、网格配置和越界检查结果，出现差异时给出最小复现输入。'
    },
    {
      id: 6, track: 'cuda', discipline: '矩阵计算', field: '可复现评测',
      title: '矩阵乘法的最佳分块大小随规模变化吗？',
      paper: 'NVIDIA CUDA Samples v12.4 · matrixMul',
      source: 'https://github.com/NVIDIA/cuda-samples/tree/v12.4/Samples/0_Introduction/matrixMul',
      problem: '对同一块支持每块 1024 线程的 GPU，使用 matrixMul 的 16×16 和 32×32 分块核，测试 256、1024、2048 阶 FP32 方阵。固定种子生成相同输入，与 CPU FP64 结果比对相对 Frobenius 误差。每组预热 10 次，用 CUDA Events 测 50 次，排除主机拷贝。报告中位耗时、P95、按 2N³ 计算的 GFLOPS，并附编译选项和逐次计时。'
    }
  ].map(openTask),

  music: [
    {
      id: 1, discipline: '音乐信息检索', field: '基频估计',
      title: '缺失基频时，YIN 还能找准音高吗？',
      paper: 'librosa.yin · librosa 0.11.0',
      source: 'https://librosa.org/doc/0.11.0/generated/librosa.yin.html',
      problem: '以 22050 Hz 采样率独立合成 2 秒稳态测试信号，基频为 200 Hz，叠加第 1 至 6 次谐波，振幅为谐波序号的倒数。构造去除基频分量的对照，两组均归一化到相同均方根。用 YIN 在 80 至 500 Hz 范围估计基频，帧长 2048、步长 256，关闭居中填充。报告绝对音分误差中位数和误差超过 50 音分的帧占比，提交合成及评测脚本。'
    },
    {
      id: 2, discipline: '音乐信息检索', field: '起音检测',
      title: '分析步长如何影响起音定位？',
      paper: 'librosa.onset.onset_detect · librosa 0.11.0',
      source: 'https://librosa.org/doc/0.11.0/generated/librosa.onset.onset_detect.html',
      problem: '固定种子 7，在 10 秒、22050 Hz 的静音数组中放置 20 个自行生成的 30 毫秒指数衰减白噪声脉冲，距边缘至少 0.2 秒、间隔至少 0.3 秒。保存首样点作为真值。对比步长 128、256、512 的 onset_detect，以 ±30 毫秒为容差做一对一匹配。提交真值、检测时刻、精确率、召回率及匹配点的绝对误差中位数。'
    },
    {
      id: 3, discipline: '声音合成', field: '频谱分析',
      title: '短时频谱能跟上快速扫频吗？',
      paper: 'scipy.signal.chirp · SciPy',
      source: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.chirp.html',
      problem: '以 16000 Hz 采样率自行合成 2 秒的线性扫频信号，频率从 300 Hz 升至 6000 Hz。使用 256、1024、2048 点 Hann 窗和固定 64 点步长做短时傅里叶变换，FFT 长度与窗长相同。只保留完整帧，按各帧中心时刻计算理论瞬时频率。提交峰值频率轨迹及每种窗长的绝对误差中位数、P95 和频率分辨率。'
    },
    {
      id: 4, discipline: '数字音频', field: '采样率转换',
      title: '多相重采样能抑制多少混叠？',
      paper: 'scipy.signal.resample_poly · SciPy',
      source: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.resample_poly.html',
      problem: '自行合成 2 秒、48000 Hz 的双频测试信号，同时叠加等幅 1000 Hz 与 11000 Hz 正弦。分别用每 3 点取 1 点和 resample_poly(up=1, down=3) 降至 16000 Hz。截取中间 1 秒，测量 1000 Hz 有用分量和折叠至 5000 Hz 的分量。提交两组频谱、两分量的幅度比（dB）、通带幅度变化和可重跑脚本。'
    }
  ].map(openTask),

  robotics: [
    {
      id: 1, discipline: '非线性控制', field: '仿真控制',
      title: '单摆起摆后能稳定直立多久？',
      paper: 'Pendulum · Gymnasium Documentation',
      source: 'https://gymnasium.farama.org/environments/classic_control/pendulum/',
      problem: '在 Pendulum-v1 中对比直接 PD 控制与能量起摆后切换 PD 的策略，两者使用相同的 PD 增益和环境力矩上限。用种子 0 至 49 分别重置，每回合 200 步。定义稳定为偏离直立方向不超过 10° 且角速度绝对值不超过 0.5 rad/s。报告最长连续稳定步数的中位数、连续稳定至少 30 步的回合比例和累计回报，附增益、切换条件及轨迹。'
    },
    {
      id: 2, discipline: '路径规划', field: '随机导航',
      title: '地面打滑后，最短路还是最可靠的路线吗？',
      paper: 'Frozen Lake · Gymnasium Documentation',
      source: 'https://gymnasium.farama.org/environments/toy_text/frozen_lake/',
      problem: '在 FrozenLake-v1 默认 4×4 地图上，对比按确定性最短路径行动与按随机转移模型做价值迭代的策略。固定折扣率 0.99，记录平局处理规则和收敛阈值。两种策略分别在开启和关闭打滑时使用相同的 1000 个重置种子测试，每回合最多 100 步。提交各组到达终点、落洞和超时的比例及成功回合平均步数，附策略网格图。'
    },
    {
      id: 3, discipline: '机械臂控制', field: '轨迹评测',
      title: '两关节机械臂的阻尼如何影响到位时间？',
      paper: 'Reacher · Gymnasium Documentation',
      source: 'https://gymnasium.farama.org/environments/mujoco/reacher/',
      problem: '在 MuJoCo Reacher-v5 中，用末端位置误差经雅可比转置生成关节控制量，再减去关节速度反馈。固定位置增益和动作裁剪范围，比较三档阻尼系数。用相同的 50 个随机种子，每回合测试 50 步。以末端到目标距离连续 5 步小于 0.02 米为到位条件，分别报告到位率、成功回合首次达标步数中位数和动作平方和。提交控制代码、环境版本和失败轨迹。'
    },
    {
      id: 4, discipline: '机器人学习', field: '策略泛化',
      title: '训练时加入观测噪声能改善平衡策略吗？',
      paper: 'Cart Pole · Gymnasium Documentation',
      source: 'https://gymnasium.farama.org/environments/classic_control/cart_pole/',
      problem: '在 CartPole-v1 中用同一套 PPO 超参数各训练两组策略，一组读取原始观测，另一组仅在杆角观测上叠加标准差 0.01 rad 的零均值高斯噪声。每组使用相同的 5 个训练种子，每个种子训练 50000 步。冻结策略后在无噪声和标准差 0.02 rad 条件下各评测 100 回合。报告每个训练种子的平均回报和达到 500 步的比例，附噪声种子、训练配置及评测命令。'
    }
  ].map(openTask)
}

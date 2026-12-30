import {ascendSite} from './hub/communities.mjs'

export const catalogs = {
  math: {
    mark: '<path fill="currentColor" stroke="none" d="M3 3h24v7h-4l-1-3H10l8 9-8 9h12l1-3h4v7H3v-4l9-9-9-9z M24 11l1.6 3.4L29 16l-3.4 1.6L24 21l-1.6-3.4L19 16l3.4-1.6z"/>',
    special: 'millennium',
    specialLabel: '千禧年难题',
    specialEn: 'Millennium Problems',
    specialHint: '查阅克雷数学研究所公布的六项未解难题及官方题面。',
    libraryLabel: '数学资源',
    libraryHint: '按数学领域查找定理库、序列数据库和研究手册。',
    library: [
      ['代数', 'Mathlib', 'Lean 形式化数学库与定理索引', 'https://leanprover-community.github.io/mathlib4_docs/'],
      ['数论', 'OEIS', '整数序列、递推关系与参考文献', 'https://oeis.org/'],
      ['分析', 'DLMF', 'NIST 特殊函数与恒等式手册', 'https://dlmf.nist.gov/'],
      ['几何', 'Stacks Project', '代数几何定义、定理与证明', 'https://stacks.math.columbia.edu/'],
      ['组合', 'FindStat', '组合对象、映射与统计量', 'https://www.findstat.org/'],
      ['概率', 'ProbabilityCourse', '概率论教材、例题与练习', 'https://www.probabilitycourse.com/']
    ]
  },
  infra: {
    mark: '<g stroke-width="2.6"><rect x="6" y="6" width="20" height="20" rx="4"/><path d="M11 2v4m10-4v4m-10 20v4m10-4v4M2 11h4m-4 10h4m20-10h4m-4 10h4"/><rect x="12" y="12" width="8" height="8" rx="1" fill="currentColor"/></g>',
    special: 'benchmarks',
    specialLabel: '性能基准',
    specialEn: 'Benchmarks',
    specialHint: '查阅训练、推理和集合通信的基准实现与评测方法。',
    featured: [
      ['训练', 'MLPerf Training', '训练到目标精度所需时间的测量规则与参考实现。', 'https://github.com/mlcommons/training'],
      ['推理', 'MLPerf Inference', '按负载场景比较推理吞吐、时延和准确率。', 'https://github.com/mlcommons/inference'],
      ['通信', 'NCCL Tests', '测量多卡集合通信的正确性、算法带宽和总线带宽。', 'https://github.com/NVIDIA/nccl-tests']
    ],
    libraryLabel: '开发资源',
    libraryHint: '查找算子开发文档、框架适配和性能分析工具。',
    library: [
      ['Ascend', 'Ascend Atlas', '查找昇腾算子任务、实现和调优记录。', ascendSite],
      ['Ascend', 'TorchNPU', 'PyTorch 昇腾适配、版本配套和安装说明。', 'https://github.com/Ascend/pytorch'],
      ['Ascend', 'TorchAir', '昇腾图编译后端与图模式示例。', 'https://github.com/Ascend/torchair'],
      ['CUDA', 'CUDA Toolkit', 'CUDA 编程指南、运行时 API 和性能优化手册。', 'https://docs.nvidia.com/cuda/'],
      ['CUDA', 'CUDA Samples', '矩阵转置、归约和多卡编程参考实现。', 'https://github.com/NVIDIA/cuda-samples'],
      ['CUDA', 'Nsight Compute', '核函数性能指标、内存访问与瓶颈分析。', 'https://docs.nvidia.com/nsight-compute/']
    ]
  },
  music: {
    mark: '<path stroke-width="3.2" d="M3 14v4m5-9v14m5-20v26m6-19v12m5-16v20m5-12v4"/>',
    special: 'evaluation',
    specialLabel: '音频评测',
    specialEn: 'Evaluation',
    specialHint: '按实验目标查找指标定义、误差容限和评测实现。',
    featured: [
      ['旋律', 'Melody', '核对音高准确率、浊音检测和八度误差的计算方法。', 'https://mir-eval.readthedocs.io/latest/api/melody.html'],
      ['起音', 'Onset detection', '在指定时间容差内匹配起音事件，计算精确率、召回率和 F 值。', 'https://mir-eval.readthedocs.io/latest/api/onset.html'],
      ['节拍', 'Beat tracking', '比较节拍序列的时间匹配、连续性与相位偏差。', 'https://mir-eval.readthedocs.io/latest/api/beat.html']
    ],
    libraryLabel: '音乐资源',
    libraryHint: '查找音乐信息检索、音频处理和可视化的开发文档。',
    library: [
      ['音频分析', 'librosa', '基频估计、起音检测、时频分析和可视化。', 'https://librosa.org/doc/latest/'],
      ['信号处理', 'SciPy Signal', '滤波器设计、频谱估计、信号生成及重采样。', 'https://docs.scipy.org/doc/scipy/reference/signal.html'],
      ['音频分析', 'Essentia', '音频特征提取、节奏与音色分析算法。', 'https://github.com/MTG/essentia'],
      ['信号处理', 'SoundFile', '读取和写入波形、采样率与声道信息。', 'https://python-soundfile.readthedocs.io/'],
      ['可视化', 'Sonic Visualiser', '检查波形、频谱和事件标注的时间对齐。', 'https://www.sonicvisualiser.org/'],
      ['音频分析', 'Aubio', '实时音高估计、节拍跟踪与起音检测。', 'https://aubio.org/']
    ]
  },
  robotics: {
    mark: '<g stroke-width="2.8"><path d="M3 28h15M7 27l3-14m4-4 8 3m3 4v3m-4 4v-4h8v4"/><circle cx="11" cy="9" r="4"/><circle cx="25" cy="13" r="3"/><path d="M12 27l1-10"/></g>',
    special: 'simulation',
    specialLabel: '仿真环境',
    specialEn: 'Simulation',
    specialHint: '选择实验环境，核对状态空间、动作范围和终止条件。',
    featured: [
      ['控制', 'Pendulum', '连续力矩控制单摆起摆并保持直立。', 'https://gymnasium.farama.org/environments/classic_control/pendulum/'],
      ['规划', 'Frozen Lake', '在带有随机滑移的网格中规划到达目标的路径。', 'https://gymnasium.farama.org/environments/toy_text/frozen_lake/'],
      ['机械臂', 'Reacher', '控制平面双关节机械臂到达目标点。', 'https://gymnasium.farama.org/environments/mujoco/reacher/'],
      ['控制', 'Cart Pole', '通过左右移动小车保持倒立摆平衡。', 'https://gymnasium.farama.org/environments/classic_control/cart_pole/']
    ],
    libraryLabel: '机器人资源',
    libraryHint: '查找仿真、运动规划和机器人控制的软件与开发文档。',
    library: [
      ['仿真', 'MuJoCo', '刚体动力学、接触模型与传感器仿真。', 'https://mujoco.readthedocs.io/en/stable/'],
      ['仿真', 'Gymnasium', '统一环境接口、随机种子、观测和动作空间。', 'https://gymnasium.farama.org/'],
      ['规划', 'MoveIt 2', '机械臂运动规划、碰撞检测和轨迹执行。', 'https://moveit.picknik.ai/main/index.html'],
      ['规划', 'OMPL', '基于采样的运动规划算法与基准。', 'https://ompl.kavrakilab.org/'],
      ['控制', 'ROS 2', '节点通信、坐标变换和机器人系统集成。', 'https://docs.ros.org/'],
      ['控制', 'Drake', '多体动力学建模、轨迹优化与控制。', 'https://drake.mit.edu/']
    ]
  }
}

const conferenceClaims = [
 ['2205.14135','FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness','系统性能','GPT-2 训练加速能否达到 3 倍？','原文摘要报告 GPT-2 在序列长度 1K 时达到 3 倍加速。固定 GPU、精度、批量和模型大小，记录基线实现、预热次数和端到端单步中位耗时，另列内核耗时。'],
 ['2106.09685','LoRA: Low-Rank Adaptation of Large Language Models','参数核算','LoRA 如何减少约 10,000 倍可训练参数？','对照摘要中 GPT-3 175B 全量微调基线。按投影层维度、层数和秩逐项计算适配器参数，列明是否训练偏置，并提供可重跑的计数脚本。'],
 ['1706.03762','Attention Is All You Need','指标复现','Transformer 能否复现 28.4 BLEU？','原文摘要报告 WMT 2014 英译德为 28.4 BLEU。固定测试集、检查点、分词与大小写设置，提交解码参数和评分命令。'],
 ['1810.04805','BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding','指标复现','BERT 的 SQuAD 2.0 测试 F1 能否达到 83.1？','摘要报告测试 F1 为 83.1。核对集成方式和无答案阈值。开发集结果须注明数据划分，单列与测试集的差异。'],
 ['1512.03385','Deep Residual Learning for Image Recognition','基线核查','ResNet 的 3.57% 错误率对应哪种设置？','摘要报告 ImageNet 测试集上集成模型的错误率为 3.57%。对照论文表格，分别列出单模型与集成、验证集与测试集以及 top-5 评估配置。'],
 ['2005.14165','Language Models are Few-Shot Learners','数据核查','GPT-3 如何评估训练集与测试集重叠？','依据论文第 4 节，核对重叠检测规则和清洗前后评测结果。注明可获得的数据范围、匹配单位和样本数，区分原文复算与替代语料实验。']
]
// The order here also fixes the original task IDs used in saved discussions.
const proceedings = [
  ['计算机系统', 'NeurIPS', 2022, 'https://papers.nips.cc/paper_files/paper/2022/hash/67d57c32e20fd0a7a302cb81d36e40d5-Abstract-Conference.html'],
  ['机器学习', 'ICLR', 2022, 'https://iclr.cc/virtual/2022/poster/6319'],
  ['自然语言处理', 'NeurIPS', 2017, 'https://papers.nips.cc/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html'],
  ['自然语言处理', 'NAACL', 2019, 'https://aclanthology.org/N19-1423/'],
  ['计算机视觉', 'CVPR', 2016, 'https://doi.org/10.1109/CVPR.2016.90'],
  ['自然语言处理', 'NeurIPS', 2020, 'https://papers.nips.cc/paper/2020/hash/1457c0d6bfcb4967418bfb8ac142f64a-Abstract.html']
]
const conferences = conferenceClaims.map(([arxiv, paper, field, title, problem], index) => {
  const [discipline, venue, year, publicationUrl] = proceedings[index]
  return {
    id: index + 1, paper, field, title, problem, source: 'https://arxiv.org/abs/' + arxiv,
    discipline, publicationType: 'conference', venue, year, publicationUrl
  }
})

const articles = [
  {
    id: 7, discipline: '机器学习', venue: 'JMLR', year: 2014,
    paper: 'Dropout: A Simple Way to Prevent Neural Networks from Overfitting',
    source: 'https://www.jmlr.org/papers/v15/srivastava14a.html',
    field: '指标复现', title: 'Dropout 能否将 MNIST 错误率降至 0.95%？',
    problem: '对照论文的 MNIST 实验，使用两个各含 8192 个单元的隐层。核对输入和隐层的保留概率、权重约束与训练计划，报告多个种子的测试错误率及波动范围。'
  },
  {
    id: 8, discipline: '自然语言处理', venue: 'TACL', year: 2020,
    paper: 'What BERT Is Not: Lessons from a New Suite of Psycholinguistic Diagnostics for Language Models',
    source: 'https://aclanthology.org/2020.tacl-1.3/',
    field: '数据核查', title: '加入否定词后，BERT 会改变预测吗？',
    problem: '复核论文的否定句诊断实验。保留原始肯定句和否定句配对，比较掩码位置上正确与错误候选词的概率排序。记录模型版本、分词方式和各组配对样本数。'
  },
  {
    id: 9, discipline: '数据挖掘', venue: 'Pattern Recognition Letters', year: 2006,
    paper: 'An Introduction to ROC Analysis',
    source: 'https://doi.org/10.1016/j.patrec.2005.10.010',
    field: '图表核查', title: 'ROC 曲线下面积与样本排序的结果一致吗？',
    problem: '依据原文对 AUC 的概率解释，用同一份二分类得分分别计算梯形积分和正负样本配对胜率。先比较无并列得分的情况，再检验并列时每对计半分的结果。'
  },
  {
    id: 10, discipline: '计算机视觉', venue: 'IJCV', year: 2004,
    paper: 'Distinctive Image Features from Scale-Invariant Keypoints',
    source: 'https://doi.org/10.1023/B:VISI.0000029664.99615.94',
    field: '指标复现', title: 'SIFT 的 0.8 距离比阈值过滤了多少误匹配？',
    problem: '复现最近邻与次近邻距离比测试。固定图像变换、特征提取和匹配真值判定规则，对照原文分别统计真匹配与误匹配在阈值过滤前后的数量和保留率。'
  },
  {
    id: 11, discipline: '数据挖掘', venue: 'Machine Learning', year: 2001,
    paper: 'Random Forests',
    source: 'https://doi.org/10.1023/A:1010933404324',
    field: '理论推导', title: '随机森林的强度和相关性如何约束泛化误差？',
    problem: '核查定理 2.3。在森林强度 s > 0 时，从边际函数出发，推导平均相关性与泛化误差上界之间的关系。标明方差估计和不等式各自需要的条件。'
  },
  {
    id: 12, discipline: '计算机系统', venue: 'TOCS', year: 1998,
    paper: 'The Part-Time Parliament',
    source: 'https://doi.org/10.1145/279227.279229',
    field: '理论推导', title: 'Paxos 如何保证两轮成功投票选定同一决议？',
    problem: '对照论文定理 1，逐步复核两轮成功投票的一致性证明。标出 B1、B2、B3 在推导中分别用于哪个步骤，并说明法定人数集合的交集为何重要。'
  }
]

export default [...articles, ...conferences].map(task => ({
  publicationType: 'journal', ...task, author: '编辑选题', posts: []
}))

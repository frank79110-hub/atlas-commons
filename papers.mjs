const gaps = {
  paper: 'On limit points of the sequence of normalized prime gaps',
  authors: 'William D. Banks, Tristan Freiberg, James Maynard',
  arxiv: '1404.5094'
}

const papers = [
  {
    id: 201, field: '离散动力系统', title: '考拉兹猜想', formula: 'n / 2  或  3n + 1',
    paper: 'Almost all orbits of the Collatz map attain almost bounded values',
    authors: 'Terence Tao', arxiv: '1909.03562', tag: '猜想 1.1', page: 1,
    problem: '从任意正整数出发，偶数除以 2，奇数乘 3 再加 1。反复执行后是否一定到达 1？',
    progress: '定理 1.3 证明，对任意趋向无穷的函数 f，在对数密度意义下，几乎所有初值 N 的轨道最小值都小于 f(N)。仍需处理例外初值，并把目标降至 1。'
  },
  {
    id: 202, field: '丢番图方程', title: '埃尔德什–施特劳斯猜想', formula: '4/n = 1/x + 1/y + 1/z',
    paper: 'Counting the number of solutions to the Erdős–Straus equation on unit fractions',
    authors: 'Christian Elsholtz, Terence Tao', arxiv: '1107.1010', tag: '第 1 节', page: 2,
    problem: '对每个大于 2 的整数 n，能否找到三个正整数 x、y、z，使它们的倒数之和恰为 4/n？允许分母重复。',
    progress: '论文研究了表示数的上下界和平均行为。一般情形需要逐个保证存在性。可先约化到奇素数，因为已有分解的分母同时乘以 k，就给出了 kn 的分解。偶数情形可直接取 n/2、n、n。'
  },
  {
    id: 203, field: '解析数论', title: '素数 k 元组猜想', formula: 'n + h₁, …, n + hₖ',
    paper: 'Small gaps between primes', authors: 'James Maynard', arxiv: '1311.4600', tag: '引言 · 猜想', page: 1,
    problem: '给定互异整数的有限集合 H，若对每个素数 p，H 模 p 都没有覆盖全部剩余类，是否存在无穷多个正整数 n，使每个 n + h（h ∈ H）同时为素数？',
    progress: '论文证明了正比例的可容许元组具有所需性质。一般猜想要求覆盖每一个指定的可容许元组，其中 H = {0, 2} 对应孪生素数。'
  },
  {
    ...gaps, id: 204, field: '解析数论', title: '素数间隔的极限点', formula: 'dₙ / log pₙ → c',
    tag: '引言 · Erdős 猜想', page: 1,
    problem: '记 pₙ 为第 n 个素数，dₙ = pₙ₊₁ − pₙ。对每个给定的实数 c ≥ 0，能否找到严格递增的下标子序列，使归一化间隔沿该子序列收敛到 c？',
    progress: '论文定理 1.1 给出一族必含极限点的差值集合。完整猜想要求每个非负实数都能取到。可对照 Erdős Problems 第 5 题。',
    reference: 'https://www.erdosproblems.com/5'
  },
  {
    ...gaps, id: 205, field: '解析数论', title: '素数间隔的指数分布', formula: 'P(a < D ≤ b) → e⁻ᵃ − e⁻ᵇ',
    tag: '公式 (1.1)', page: 1,
    problem: '从 1 到 N 均匀抽取 n，令 D = (pₙ₊₁ − pₙ) / log pₙ。对每个固定的 0 ≤ a < b，当 N 趋于无穷时，D 落入 (a,b] 的概率是否趋于 exp(−a) − exp(−b)？',
    progress: '论文指出，在适当的素数元组猜想假设下可推出该分布。任务是给出无条件证明或反例。即使确认所有极限点，也还需确定每个区间的出现频率。'
  }
]

export default papers.map(item => ({
  ...item, collection: 'papers', status: 'open', level: '开放问题',
  source: 'https://arxiv.org/pdf/' + item.arxiv + '#page=' + item.page,
  checkedAt: '2026-12-29'
}))

export const millennium = [
 [101,'数论','黎曼猜想','Re(s) = 1/2','黎曼 ζ 函数的每个非平凡零点，实部是否都恰好等于 1/2？验证有限多个零点只能提供数值证据。','riemann-hypothesis'],
 [102,'计算复杂性','P 与 NP 问题','P ≟ NP','如果一个判定问题的肯定答案有可在多项式时间内验证的多项式长度证书，是否总能在确定性多项式时间内判定该问题？','p-vs-np'],
 [103,'分析','纳维–斯托克斯方程','∇ · u = 0','对于三维不可压缩流体，满足规定条件的光滑无散初值是否总能产生全局光滑解？证明全局存在与光滑性，或按官方条件构造发生失效的例子。','navier-stokes-equation'],
 [104,'代数几何','霍奇猜想','H²ᵖ(X, ℚ) ∩ Hᵖ˒ᵖ(X)','给定光滑复射影簇 X，每个有理霍奇类是否都可以写成余维 p 的代数子簇的上同调类的有理线性组合？','hodge-conjecture'],
 [105,'数论','伯奇与斯温纳顿–戴尔猜想','ordₛ₌₁ L(E,s) = rank E(ℚ)','对任意定义在有理数域上的椭圆曲线 E，其 L 函数在 s = 1 处的零点阶数是否恰好等于有理点群的秩？','birch-and-swinnerton-dyer-conjecture'],
 [106,'数学物理','杨–米尔斯理论与质量间隙','Δ > 0','对任意紧单规范群，在四维欧氏空间上严格构造满足官方公理要求的非平凡量子杨–米尔斯理论，并证明真空之上存在严格为正的质量间隙。','yang-mills-the-maths-gap']
].map(([id,field,title,formula,problem,slug])=>({
 id,field,title,formula,problem,status:'open',collection:'millennium',checkedAt:'2026-12-29',
 source:'https://www.claymath.org/millennium/'+slug+'/',
 tag:'克雷数学研究所',level:'未解决'
}))

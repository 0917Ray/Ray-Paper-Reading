/* ==========================================================================
   Ray Paper Reading · Taxonomies (Topics & Writing Merits) + Verified Papers
   Set `figure: "./figures/xxx.png"` on any entry when adding custom figures.
   ========================================================================== */

window.SITE_I18N = {
  en: {
    pageTitle: "Ray Paper Reading",
    brandTitle: "Ray Paper Reading",
    darkOffLabel: "Dark",
    darkOnLabel: "Light",
    heroTitle: "Paper Reading Thread",
    heroLeadHtml:
      "Papers from my regular reading, each annotated with specific merits worth revisiting.",
    searchPlaceholder: "Filter by keyword, author, institution...",
    sortLabel: "Sort",
    sortRead: "Read",
    sortPub: "Published",
    resetBtn: "Reset",
    topicAxis: "Topic",
    meritAxis: "Merit",
    venueAxis: "Venue",
    yearAxis: "Year",
    allOption: "All",
    showingCount: function (shown, total) {
      return shown + " / " + total + " papers";
    },
    readPrefix: "Read · ",
    pubPrefix: "Pub · ",
    topicsInlineLabel: "Topic",
    meritsInlineLabel: "Merit",
    emptyState: "No papers match the active topic, merit, and keyword filters.",
    backLink: "← All Papers",
    bylineVenue: "Venue & Published",
    bylineRead: "Read Date",
    bylineAuthors: "Authors",
    bylineInst: "Institutions",
    bylineTopics: "Research Topics",
    bylineMerits: "Exemplary Merits",
    bylineSource: "Paper Link",
    openPaper: "arXiv / Proceedings ↗",
    tocHeading: "Contents",
    bibtexHeading: "BibTeX",
    copyBibtex: "Copy",
    copiedBibtex: "Copied ✓",
    footerNote: "Ray Paper Reading"
  },
  zh: {
    pageTitle: "Ray 论文精读库",
    brandTitle: "Ray 论文精读",
    darkOffLabel: "夜读",
    darkOnLabel: "日间",
    heroTitle: "Paper Reading Thread",
    heroLeadHtml:
      "平时读到的好论文记录，每篇都标注了值得借鉴的优点（Merits）。",
    searchPlaceholder: "检索标题、作者、机构、刊物或核心概念...",
    sortLabel: "排序",
    sortRead: "阅读时间",
    sortPub: "发表时间",
    resetBtn: "重置",
    topicAxis: "研究主题",
    meritAxis: "亮点优点",
    venueAxis: "发表会议",
    yearAxis: "发表年份",
    allOption: "全部",
    showingCount: function (shown, total) {
      return "共展示 " + shown + " / " + total + " 篇";
    },
    readPrefix: "阅读 · ",
    pubPrefix: "发表 · ",
    topicsInlineLabel: "主题",
    meritsInlineLabel: "优点",
    emptyState: "没有同时满足当前主题、优点与关键词的论文。",
    backLink: "← 返回论文列表",
    bylineVenue: "发表刊物与时间",
    bylineRead: "精读日期",
    bylineAuthors: "论文作者",
    bylineInst: "作者机构",
    bylineTopics: "研究主题标签",
    bylineMerits: "值得借鉴的优点",
    bylineSource: "原文链接",
    openPaper: "打开原论文 ↗",
    tocHeading: "本篇大纲",
    bibtexHeading: "BibTeX 引用",
    copyBibtex: "复制",
    copiedBibtex: "已复制 ✓",
    footerNote: "Ray 论文精读"
  }
};

/* 1. Research Topic Taxonomy */
window.TOPIC_TAXONOMY = [
  { id: "TTA", en: "TTA", zh: "TTA" },
  { id: "TTT", en: "TTT", zh: "TTT" },
  { id: "CV", en: "CV", zh: "CV" },
  { id: "VLM", en: "VLM", zh: "VLM" },
  { id: "LLM", en: "LLM", zh: "LLM" },
  { id: "Synthetic Data", en: "Synthetic Data", zh: "合成数据" },
  { id: "Theory", en: "Theory", zh: "理论分析" },
  { id: "EBM", en: "EBM", zh: "能量模型" }
];

/* 2. Paper Craft & Merit Taxonomy */
window.MERIT_TAXONOMY = [
  { id: "novelty", en: "Novelty", zh: "Novelty · 视角新颖" },
  { id: "introduction", en: "Introduction", zh: "Introduction · 引言典范" },
  { id: "figure", en: "Figure", zh: "Figure · 配图惊艳" },
  { id: "theory", en: "Theory", zh: "Theory · 推导扎实" },
  { id: "experiments", en: "Experiments", zh: "Experiments · 实验诊断强" },
  { id: "simplicity", en: "Simplicity", zh: "Simplicity · 极简有效" }
];

/* 2.5 Core Venues (Plus any new venueTag in PAPERS_DATA is auto-discovered) */
window.VENUE_TAXONOMY = ["ICLR", "NeurIPS", "ICML", "CVPR", "ICCV", "ECCV", "ACL", "arXiv"];

/* 3. Verified Paper Archive */
window.PAPERS_DATA = [
  {
    slug: "high-dim-synthetic-data-selection",
    venue: "ICLR 2026 Oral",
    venueTag: "ICLR",
    year: "2026",
    pubSort: "2025-10",
    readDate: "2026-12-06",
    authors: "Parham Rezaei, Filip Kovačević, Francesco Locatello, Marco Mondelli",
    paperUrl: "https://arxiv.org/abs/2510.08123",
    figure: "",
    topics: ["Synthetic Data", "Theory", "CV", "LLM"],
    merits: ["novelty", "theory", "introduction"],
    en: {
      pubDate: "Oct 2025",
      title: "High-Dimensional Analysis of Synthetic Data Selection",
      institution: "Institute of Science and Technology Austria (ISTA)",
      summaryHtml:
        "Investigates which statistical properties of synthetic data actually govern downstream generalization when mixed with real data. Using high-dimensional random matrix asymptotics, the authors prove a striking dichotomy: <strong>mean shift has zero impact on test risk</strong> under standard normalization, whereas <strong>matching target covariance is provably optimal</strong>.",
      takeawayHtml:
        "<strong>Takeaway:</strong> Stop filtering synthetic data purely for visual fidelity or mean prototype proximity; matching second-order feature covariance transfers cleanly from high-dimensional linear theory to Diffusion/GAN subsets on ResNets and Transformers.",
      toc: [
        { id: "core-question", label: "The Synthetic Data Paradox" },
        { id: "theoretical-dichotomy", label: "Mean Shift vs. Covariance Shift" },
        { id: "practical-selection", label: "Covariance Matching Algorithm" },
        { id: "craft-merits", label: "Why Introduction & Theory Shine" }
      ],
      marginNotes: [
        {
          title: "Merit · Introduction",
          body: "Opens by contrasting rapid generative progress against the lack of principled selection criteria, framing a crisp mathematical question within three paragraphs."
        },
        {
          title: "Merit · Novelty & Theory",
          body: "Derives exact asymptotic excess risk across both under- and over-parameterized regimes via random matrix theory, yielding a counter-intuitive design rule."
        }
      ],
      sectionsHtml: `
        <h2 id="core-question">The Synthetic Data Paradox</h2>
        <p>
          Modern generative models synthesize photorealistic images and fluent text, yet naively augmenting real datasets with synthetic samples frequently degrades downstream generalization. Heuristic filters focus on individual sample quality or class-prototype similarity, leaving open <strong>which distributional moment actually controls test error</strong>.
        </p>

        <h2 id="theoretical-dichotomy">Mean Shift vs. Covariance Shift</h2>
        <p>
          Studying high-dimensional regression trained on $n_{\\mathrm{real}}$ target samples and $n_{\\mathrm{syn}}$ synthetic samples as $d, n \\to \\infty$ proportionally, the authors isolate two distributional discrepancies between synthetic features $x_{\\mathrm{syn}} \\sim (\\boldsymbol{\\mu}_{\\mathrm{syn}}, \\boldsymbol{\\Sigma}_{\\mathrm{syn}})$ and target real data $x_{\\mathrm{real}} \\sim (\\boldsymbol{\\mu}_{\\mathrm{real}}, \\boldsymbol{\\Sigma}_{\\mathrm{real}})$:
        </p>
        <div class="math-block">
          $$\\Delta \\boldsymbol{\\mu} = \\boldsymbol{\\mu}_{\\mathrm{syn}} - \\boldsymbol{\\mu}_{\\mathrm{real}}, \\qquad \\Delta \\boldsymbol{\\Sigma} = \\boldsymbol{\\Sigma}_{\\mathrm{syn}} - \\boldsymbol{\\Sigma}_{\\mathrm{real}}$$
        </div>
        <p>
          Remarkably, under natural feature normalizations, <strong>the asymptotic generalization error is completely invariant to $\\Delta \\boldsymbol{\\mu}$</strong>, while $\\Delta \\boldsymbol{\\Sigma}$ directly governs excess risk in both under-parameterized and over-parameterized regimes. Minimizing test error uniquely requires <strong>$\\boldsymbol{\\Sigma}_{\\mathrm{syn}} = \\boldsymbol{\\Sigma}_{\\mathrm{real}}$</strong>.
        </p>

        <h2 id="practical-selection">Covariance Matching Algorithm</h2>
        <p>
          Guided by theory, the authors extract pretrained embeddings and greedily select a synthetic subset whose empirical feature covariance aligns with the small real training split. This parameter-light procedure consistently matches or beats complex selection baselines across CIFAR-10, ImageNet-100, RxRx1, StyleGAN2, PixArt-$\\alpha$, and Stable Diffusion.
        </p>

        <h2 id="craft-merits">Why Introduction & Theory Shine</h2>
        <ul>
          <li><strong>Exemplary Introduction:</strong> Avoids vague hype around synthetic data and immediately pins down a falsifiable statistical question.</li>
          <li><strong>Theory-to-Practice Bridge:</strong> Instead of leaving random-matrix formulas as purely descriptive, the paper turns the exact optimality condition into a dead-simple selection rule validated on non-linear backbones.</li>
        </ul>
      `
    },
    zh: {
      pubDate: "2025.10",
      title: "合成数据筛选的高维统计理论分析 (High-Dimensional Analysis of Synthetic Data Selection)",
      institution: "奥地利科学技术研究所 (ISTA)",
      summaryHtml:
        "从高维随机矩阵渐近理论出发，剖析真实数据与合成数据混合训练时究竟什么统计性质决定了测试泛化误差。论文严格证明了一个极具反直觉的结论：在常规归一化下，<strong>合成数据的均值偏移完全不影响泛化误差</strong>，而<strong>匹配目标真实分布的协方差矩阵才是理论最优准则</strong>。",
      takeawayHtml:
        "<strong>Takeaway：</strong>筛选生成数据时只盯单样本逼真度或类中心距离是次优的，二阶特征协方差对齐（Covariance Matching）不仅在线性高维区严格最优，迁移到扩散模型与深度网络微调同样简洁强悍。",
      toc: [
        { id: "core-question", label: "合成数据混合训练的核心疑问" },
        { id: "theoretical-dichotomy", label: "均值偏移无关性与协方差最优性" },
        { id: "practical-selection", label: "特征协方差匹配筛选算法" },
        { id: "craft-merits", label: "写作亮点复盘：引言与理论落地" }
      ],
      marginNotes: [
        {
          title: "优点标注 · Introduction",
          body: "开篇三段直接点破“生成样本越像真实样本越好”的模糊经验主义，迅速收束到可严格证明的统计矩问题，极具顶会 Oral 范本价值。"
        },
        {
          title: "优点标注 · Novelty & Theory",
          body: "同时覆盖欠参数化与过参数化高维极限，把复杂的随机矩阵不动点方程提炼为一句清晰的工程指导原则。"
        }
      ],
      sectionsHtml: `
        <h2 id="core-question">合成数据混合训练的核心疑问</h2>
        <p>
          尽管现代生成模型合成的样本高度逼真，但将其直接混入真实训练集往往无法稳定降低测试误差。现有启发式筛选多关注单样本置信度或与类中心均值的距离，却始终未回答<strong>合成分布的哪一阶统计量真正控制下游泛化风险</strong>。
        </p>

        <h2 id="theoretical-dichotomy">均值偏移无关性与协方差最优性</h2>
        <p>
          作者在高维比例极限（$d, n \\to \\infty$）下分析真实样本与合成样本混合训练的精确泛化风险，将分布差异拆解为一阶均值偏移与二阶协方差偏移：
        </p>
        <div class="math-block">
          $$\\Delta \\boldsymbol{\\mu} = \\boldsymbol{\\mu}_{\\mathrm{syn}} - \\boldsymbol{\\mu}_{\\mathrm{real}}, \\qquad \\Delta \\boldsymbol{\\Sigma} = \\boldsymbol{\\Sigma}_{\\mathrm{syn}} - \\boldsymbol{\\Sigma}_{\\mathrm{real}}$$
        </div>
        <p>
          理论推导证明：在自然的特征归一化条件下，<strong>一阶均值偏移 $\\Delta \\boldsymbol{\\mu}$ 对渐近测试误差没有任何影响</strong>；相反，二阶协方差失配 $\\Delta \\boldsymbol{\\Sigma}$ 直接决定了超额风险，且无论在欠参数化还是过参数化区间，令 <strong>$\\boldsymbol{\\Sigma}_{\\mathrm{syn}} = \\boldsymbol{\\Sigma}_{\\mathrm{real}}$</strong> 均为最小化泛化误差的最优选择。
        </p>

        <h2 id="practical-selection">特征协方差匹配筛选算法</h2>
        <p>
          基于上述定理，论文提出在特征空间直接筛选经验协方差最贴近真实训练集的合成子集。这一极简策略在从头训练、知识蒸馏与微调场景下，跨 ResNet、Transformer 以及 Stable Diffusion、PixArt-$\\alpha$ 等多种生成器全面优于复杂筛选基线。
        </p>

        <h2 id="craft-merits">写作亮点复盘：引言与理论落地</h2>
        <ul>
          <li><strong>Introduction 写法值得精读：</strong>不堆砌冗长背景，第一页即抛出反直觉核心发现（Mean shift does not matter, Covariance matching is optimal），审稿人一眼就能抓住贡献上限。</li>
          <li><strong>理论与实验闭环极佳：</strong>很多理论文章止步于高斯假设，本文专门设计了跨越五种生成模型与视觉基准的实证桥梁，彻底打消了高维线性假设的迁移顾虑。</li>
        </ul>
      `
    },
    bibtex: `@inproceedings{rezaei2026highdimensional,
  title={High-Dimensional Analysis of Synthetic Data Selection},
  author={Rezaei, Parham and Kova{\\v{c}}evi{\\'c}, Filip and Locatello, Francesco and Mondelli, Marco},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2026}
}`
  },
  {
    slug: "tea-test-time-energy-adaptation",
    venue: "CVPR 2024",
    venueTag: "CVPR",
    year: "2024",
    pubSort: "2024-06",
    readDate: "2026-12-04",
    authors: "Yige Yuan, Bingbing Xu, Liang Hou, Fei Sun, Huawei Shen, Xueqi Cheng",
    paperUrl: "https://arxiv.org/abs/2311.14402",
    figure: "",
    topics: ["TTA", "TTT", "CV", "EBM"],
    merits: ["novelty", "figure", "theory"],
    en: {
      pubDate: "Jun 2024",
      title: "TEA: Test-Time Energy Adaptation",
      institution: "ICT, Chinese Academy of Sciences · Kuaishou · UCAS",
      summaryHtml:
        "Reframes discriminative test-time adaptation from an <strong>energy-based generative perspective</strong>. Instead of minimizing prediction entropy alone (which suffers from overconfident miscalibration under covariate shift), TEA reinterprets classifier logits as an <strong>Energy-Based Model</strong> and aligns marginal energy with incoming test data via Contrastive Divergence.",
      takeawayHtml:
        "<strong>Takeaway:</strong> Entropy minimization only sharpens decision boundaries $p(y|x)$ blindly, whereas lowering free energy $E_\\theta(x)$ directly equips the classifier with marginal target-distribution perception $p_\\theta(x)$.",
      toc: [
        { id: "entropy-pitfall", label: "Blindness of Conditional Entropy" },
        { id: "energy-formulation", label: "Classifier as an Energy-Based Model" },
        { id: "contrastive-sgld", label: "Contrastive Divergence with SGLD" },
        { id: "craft-merits", label: "Merit Audit: Novelty & Visual Figures" }
      ],
      marginNotes: [
        {
          title: "Merit · Novelty",
          body: "Bridges Grathwohl et al.'s Joint Energy-Based Model (JEM) into source-free Test-Time Adaptation, solving calibration collapse from first principles."
        },
        {
          title: "Merit · Figure Design",
          body: "The 2D energy-landscape contour plots comparing Tent vs. TEA visually explain why entropy minimization over-confidently misclassifies OOD samples."
        }
      ],
      sectionsHtml: `
        <h2 id="entropy-pitfall">Blindness of Conditional Entropy</h2>
        <p>
          Mainstream TTA methods such as Tent adapt normalization parameters by minimizing conditional prediction entropy $H(p_\\theta(y|x))$. Yet under severe covariate shifts, <strong>optimizing $p_\\theta(y|x)$ without modeling marginal $p_\\theta(x)$</strong> pushes out-of-distribution inputs deep into wrong decision regions with dangerously high confidence.
        </p>

        <h2 id="energy-formulation">Classifier as an Energy-Based Model</h2>
        <p>
          Without changing the pretrained classifier architecture $f_\\theta: \\mathbb{R}^D \\to \\mathbb{R}^K$, TEA expresses the marginal density $p_\\theta(x) = \\exp(-E_\\theta(x)) / Z(\\theta)$ via the Helmholtz free energy over logits:
        </p>
        <div class="math-block">
          $$E_\\theta(x) = -T \\log \\sum_{y=1}^{K} \\exp\\!\\left(\\frac{f_\\theta(x)[y]}{T}\\right)$$
        </div>

        <h2 id="contrastive-sgld">Contrastive Divergence with SGLD</h2>
        <p>
          To maximize log-likelihood on unlabeled test batches $x_{\\mathrm{test}}$ without computing the intractable partition function $Z(\\theta)$, TEA estimates the log-likelihood gradient via Contrastive Divergence:
        </p>
        <div class="math-block">
          $$\\nabla_\\theta \\log p_\\theta(x_{\\mathrm{test}}) = -\\nabla_\\theta E_\\theta(x_{\\mathrm{test}}) + \\mathbb{E}_{x^- \\sim p_\\theta(x)}\\big[\\nabla_\\theta E_\\theta(x^-)\\big]$$
        </div>
        <p>
          Negative fantasy samples $x^-$ are synthesized on-the-fly via short-run <strong>Stochastic Gradient Langevin Dynamics (SGLD)</strong>, pulling energy down on real target inputs while pushing energy up on hallucinated low-energy regions.
        </p>

        <h2 id="craft-merits">Merit Audit: Novelty & Visual Figures</h2>
        <ul>
          <li><strong>Exemplary Figure Craft:</strong> Toy 2D decision-boundary + energy-contour visualizations make an abstract probabilistic gap immediately intuitive before presenting benchmark tables.</li>
          <li><strong>Trade-off to Note:</strong> Running inner-loop SGLD Langevin steps introduces extra backward passes wrt inputs $x$, trading test-time compute for markedly stronger calibration and accuracy.</li>
        </ul>
      `
    },
    zh: {
      pubDate: "2024.06",
      title: "TEA：测试时能量自适应 (TEA: Test-Time Energy Adaptation)",
      institution: "中科院计算所 (ICT, CAS) · 快手科技 · 中国科学院大学",
      summaryHtml:
        "跳出传统测试时自适应仅优化条件预测熵 $p(y|x)$ 的局限，创新性地将预训练判别式分类器重构为<strong>基于能量的模型（EBM）</strong>。通过<strong>对比散度与朗之万动力学采样</strong>对齐测试集边缘分布 $p_\\theta(x)$，显著缓解了协变量偏移下的过度自信校准崩溃。",
      takeawayHtml:
        "<strong>Takeaway：</strong>单纯最小化条件熵只是盲目推高预测置信度，而直接压低目标测试样本的自由能 $E_\\theta(x)$ 才能让分类器真正感知目标域的边缘特征分布。",
      toc: [
        { id: "entropy-pitfall", label: "传统条件熵最小化的校准盲区" },
        { id: "energy-formulation", label: "将判别分类器转化为能量模型" },
        { id: "contrastive-sgld", label: "基于朗之万采样的对比散度更新" },
        { id: "craft-merits", label: "写作亮点复盘：视角创新与配图设计" }
      ],
      marginNotes: [
        {
          title: "优点标注 · Novelty",
          body: "巧妙引入联合能量模型（JEM）思想，在不改动分类网络结构与源域训练流程的前提下，为无源测试时自适应补齐了生成式边缘分布视角。"
        },
        {
          title: "优点标注 · Figure",
          body: "原论文中的二维能量等高线与决策边界对比图极为惊艳，一眼看清为何熵最小化会把偏移样本推向错误高置信区域，非常值得画图时参考。"
        }
      ],
      sectionsHtml: `
        <h2 id="entropy-pitfall">传统条件熵最小化的校准盲区</h2>
        <p>
          以 Tent 为代表的主流 TTA 方法通过最小化条件预测熵 $H(p_\\theta(y|x))$ 更新归一化层参数。但在剧烈协变量偏移下，<strong>只压缩条件不确定性而缺乏对输入边缘分布 $p_\\theta(x)$ 的感知</strong>，极易放大确认偏误（Confirmation Bias），导致模型对分布外错判样本给出极高置信度。
        </p>

        <h2 id="energy-formulation">将判别分类器转化为能量模型</h2>
        <p>
          无需修改预训练分类器结构 $f_\\theta: \\mathbb{R}^D \\to \\mathbb{R}^K$，TEA 利用分类对数几率（Logits）直接定义边缘分布自由能函数：
        </p>
        <div class="math-block">
          $$E_\\theta(x) = -T \\log \\sum_{y=1}^{K} \\exp\\!\\left(\\frac{f_\\theta(x)[y]}{T}\\right)$$
        </div>

        <h2 id="contrastive-sgld">基于朗之万采样的对比散度更新</h2>
        <p>
          为在无标签测试批数据 $x_{\\mathrm{test}}$ 上最大化边缘对数似然并绕开配分函数 $Z(\\theta)$，TEA 采用对比散度（Contrastive Divergence）估计梯度：
        </p>
        <div class="math-block">
          $$\\nabla_\\theta \\log p_\\theta(x_{\\mathrm{test}}) = -\\nabla_\\theta E_\\theta(x_{\\mathrm{test}}) + \\mathbb{E}_{x^- \\sim p_\\theta(x)}\\big[\\nabla_\\theta E_\\theta(x^-)\\big]$$
        </div>
        <p>
          其中负样本 $x^-$ 通过短步数<strong>随机梯度朗之万动力学（SGLD）</strong>在线合成：第一项压低真实测试样本的能量，第二项抬高模型幻觉区的能量，从而使能量曲面贴合目标测试流形。
        </p>

        <h2 id="craft-merits">写作亮点复盘：视角创新与配图设计</h2>
        <ul>
          <li><strong>Figure 极具教学美感：</strong>用直观的玩具分布等高线图把抽象的配分函数与校准误差可视化，先建立几何直觉再给公式，阅读顺畅度极高。</li>
          <li><strong>工程代价权衡：</strong>内循环 SGLD 需要对输入图像求梯度并迭代多步，测试期延迟高于单步熵最小化，属于典型的以测试时算力换取分布感知与校准鲁棒性。</li>
        </ul>
      `
    },
    bibtex: `@inproceedings{yuan2024tea,
  title={TEA: Test-time Energy Adaptation},
  author={Yuan, Yige and Xu, Bingbing and Hou, Liang and Sun, Fei and Shen, Huawei and Cheng, Xueqi},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
  pages={23901--23911},
  year={2024}
}`
  },
  {
    slug: "sar-stable-tta-dynamic-wild",
    venue: "ICLR 2023 Oral",
    venueTag: "ICLR",
    year: "2023",
    pubSort: "2023-05",
    readDate: "2026-11-30",
    authors: "Shuaicheng Niu, Jiaxiang Wu, Yifan Zhang, Zhiquan Wen, Yaofo Chen, Peilin Zhao, Mingkui Tan",
    paperUrl: "https://arxiv.org/abs/2302.12400",
    figure: "",
    topics: ["TTA", "CV"],
    merits: ["introduction", "experiments", "novelty"],
    en: {
      pubDate: "May 2023",
      title: "Towards Stable Test-Time Adaptation in Dynamic Wild World",
      institution: "South China University of Technology (SCUT) · Tencent AI Lab · NUS",
      summaryHtml:
        "Systematically diagnoses why prior TTA methods silently collapse in realistic <strong>wild test streams</strong> featuring mixed domain shifts, batch size = 1, and online label imbalance. Proposes <strong>SAR (Sharpness-Aware and Reliable)</strong> entropy minimization on batch-agnostic norms with automatic collapse recovery.",
      takeawayHtml:
        "<strong>Takeaway:</strong> BatchNorm statistics are toxic under single-sample or imbalanced wild streams; pairing GroupNorm/LayerNorm with high-entropy sample filtering and SAM flat-minima optimization makes online TTA genuinely deployable.",
      toc: [
        { id: "wild-diagnosis", label: "Three Practical Killers in Wild TTA" },
        { id: "norm-analysis", label: "Why BatchNorm Fails & Norm Choice" },
        { id: "sar-objective", label: "Sharpness-Aware Reliable Minimization" },
        { id: "craft-merits", label: "Merit Audit: Problem Motivation & Diagnosis" }
      ],
      marginNotes: [
        {
          title: "Merit · Introduction",
          body: "Masterclass in problem-driven writing: exposes the unrealistic hidden assumptions of standard TTA benchmarks (large i.i.d. single-shift batches) right in Section 1."
        },
        {
          title: "Merit · Experiments",
          body: "Constructs thorough diagnostic ablations isolating gradient norms of noisy samples and comparing BN, GN, and LN behaviors under online imbalance."
        }
      ],
      sectionsHtml: `
        <h2 id="wild-diagnosis">Three Practical Killers in Wild TTA</h2>
        <p>
          Standard TTA evaluations quietly assume large, class-balanced batches drawn from a single stationary corruption. SAR demonstrates that real-world deployment violates all three assumptions simultaneously: <strong>(1) mixed concurrent distribution shifts</strong>, <strong>(2) tiny or single-instance test batches</strong>, and <strong>(3) temporally correlated, imbalanced label streams</strong>.
        </p>

        <h2 id="norm-analysis">Why BatchNorm Fails & Norm Choice</h2>
        <p>
          Empirical diagnosis shows that test-time BatchNorm estimation degrades catastrophically under batch size 1 or online label skew. Switching to batch-agnostic <strong>GroupNorm (ResNet) or LayerNorm (ViT)</strong> avoids batch-statistic bias, yet online entropy minimization on GN/LN models turns out to be far more prone to <strong>trivial constant-output collapse</strong> caused by large-gradient noisy samples.
        </p>

        <h2 id="sar-objective">Sharpness-Aware Reliable Minimization</h2>
        <p>
          To prevent noisy outliers from dominating online updates on GN/LN backbones, SAR filters out high-entropy unreliable samples ($H(\\hat{y}(x; \\theta)) \\ge E_0$) and optimizes a <strong>flatness-seeking minimax objective</strong> around perturbation radius $\\rho$:
        </p>
        <div class="math-block">
          $$\\min_{\\theta} \\max_{\\|\\boldsymbol{\\epsilon}\\|_2 \\le \\rho} \\sum_{x \\in \\mathcal{B}} \\mathbb{I}\\!\\big[H(\\hat{y}(x; \\theta)) < E_0\\big] \\cdot H\\!\\big(\\hat{y}(x; \\theta + \\boldsymbol{\\epsilon})\\big)$$
        </div>
        <p>
          Paired with a lightweight moving-average entropy monitor that resets weights if collapse is detected, SAR sustains stable adaptation over long, non-stationary wild streams.
        </p>

        <h2 id="craft-merits">Merit Audit: Problem Motivation & Diagnosis</h2>
        <ul>
          <li><strong>Exemplary Introduction & Empirical Diagnosis:</strong> Every algorithmic component (GN/LN switch $\\to$ reliable margin filter $\\to$ SAM flat basin $\\to$ recovery) is motivated by a concrete failure experiment rather than ad-hoc module stacking.</li>
        </ul>
      `
    },
    zh: {
      pubDate: "2023.05",
      title: "面向动态真实开放世界的稳定测试时自适应 (SAR)",
      institution: "华南理工大学 (SCUT) · 腾讯 AI Lab · 新加坡国立大学 (NUS)",
      summaryHtml:
        "犀利剖析了传统测试时自适应在真实动态开放场景（<strong>多域混合偏移、单样本小批量、在线类别极度不均衡</strong>）下频繁坍缩的根源。系统性验证了归一化层的影响，并提出结合低熵可靠样本筛选、<strong>锐度感知平坦极小值优化（SAM）</strong>与崩溃自动重置的 SAR 算法。",
      takeawayHtml:
        "<strong>Takeaway：</strong>BatchNorm 在单样本或类别偏斜流下必然失效，而换用 GroupNorm / LayerNorm 后必须抑制高噪声大梯度离群样本，将其引导至损失平坦区才能实现长周期稳定在线自适应。",
      toc: [
        { id: "wild-diagnosis", label: "真实开放场景搞垮传统 TTA 的三大杀手" },
        { id: "norm-analysis", label: "归一化层诊断：为何换掉 BN 后仍会坍缩" },
        { id: "sar-objective", label: "锐度感知可靠熵最小化目标" },
        { id: "craft-merits", label: "写作亮点复盘：痛点切入与诊断闭环" }
      ],
      marginNotes: [
        {
          title: "优点标注 · Introduction",
          body: "问题驱动型论文的教科书级引言：直接戳破理想实验室基准（大 Batch、单一噪声、均匀类别）与真实部署流的巨大鸿沟，立意高度瞬间拉开。"
        },
        {
          title: "优点标注 · Experiments",
          body: "不是盲目堆加模块，而是先做诊断实验发现“GN/LN 虽不怕小批量但极易被大梯度噪声样本带崩”，再针对性引入平坦极小值优化，因果链条严丝合缝。"
        }
      ],
      sectionsHtml: `
        <h2 id="wild-diagnosis">真实开放场景搞垮传统 TTA 的三大杀手</h2>
        <p>
          早期 TTA 基准默认每个测试批次包含大量独立同分布、类别均衡且来自单一固定损坏类型的图像。本文指出真实动态流同时面临三大严苛挑战：<strong>（1）多种分布偏移混合并存</strong>、<strong>（2）测试批量极小甚至为单样本</strong>、以及<strong>（3）在线标签分布随时间剧烈偏斜</strong>。
        </p>

        <h2 id="norm-analysis">归一化层诊断：为何换掉 BN 后仍会坍缩</h2>
        <p>
          实验诊断显示，依赖批统计量的 BatchNorm 在单样本与类别不均衡下严重失真；改用不依赖批统计的 <strong>GroupNorm 或 LayerNorm（如 ViT）</strong>虽规避了统计偏差，但在无监督在线熵最小化中却更容易受高熵噪声样本的大梯度冲击，退化为所有输入均预测同一类别的<strong>平凡坍缩解</strong>。
        </p>

        <h2 id="sar-objective">锐度感知可靠熵最小化目标</h2>
        <p>
          针对上述诊断结论，SAR 首先剔除高不确定性离群样本（仅保留 $H(\\hat{y}(x; \\theta)) < E_0$），进而在参数邻域半径 $\\rho$ 内求解<strong>锐度感知极小极大目标</strong>，使模型收敛到对大梯度噪声不敏感的平坦盆地：
        </p>
        <div class="math-block">
          $$\\min_{\\theta} \\max_{\\|\\boldsymbol{\\epsilon}\\|_2 \\le \\rho} \\sum_{x \\in \\mathcal{B}} \\mathbb{I}\\!\\big[H(\\hat{y}(x; \\theta)) < E_0\\big] \\cdot H\\!\\big(\\hat{y}(x; \\theta + \\boldsymbol{\\epsilon})\\big)$$
        </div>
        <p>
          同时辅以轻量级滑动平均熵监控器，一旦检测到模型濒临坍缩即刻触发权重恢复，保障无限长测试流的长期稳定。
        </p>

        <h2 id="craft-merits">写作亮点复盘：痛点切入与诊断闭环</h2>
        <ul>
          <li><strong>环环相扣的叙事逻辑：</strong>写改进型方法论文最忌讳“A+B+C 拼盘感”，SAR 每一小节都遵循“真实失效现象 $\\to$ 梯度机理诊断 $\\to$ 最小化干预设计”，是极佳的方法论写作模板。</li>
        </ul>
      `
    },
    bibtex: `@inproceedings{niu2023towards,
  title={Towards Stable Test-Time Adaptation in Dynamic Wild World},
  author={Niu, Shuaicheng and Wu, Jiaxiang and Zhang, Yifan and Wen, Zhiquan and Chen, Yaofo and Zhao, Peilin and Tan, Mingkui},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2023}
}`
  },
  {
    slug: "tpt-test-time-prompt-tuning-vlm",
    venue: "NeurIPS 2022",
    venueTag: "NeurIPS",
    year: "2022",
    pubSort: "2022-12",
    readDate: "2026-11-26",
    authors: "Manli Shu, Weili Nie, De-An Huang, Zhiding Yu, Tom Goldstein, Anima Anandkumar, Chaowei Xiao",
    paperUrl: "https://arxiv.org/abs/2209.07511",
    figure: "",
    topics: ["TTA", "TTT", "VLM", "CV"],
    merits: ["simplicity", "novelty", "experiments"],
    en: {
      pubDate: "Dec 2022",
      title: "Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models",
      institution: "University of Maryland · NVIDIA · Caltech · ASU",
      summaryHtml:
        "Pioneers single-instance test-time prompt tuning (<strong>TPT</strong>) for pretrained vision-language models such as CLIP. Given <strong>only a single unlabeled test image</strong> without any training data or batch queue, TPT adapts learnable text context prompts on-the-fly by enforcing prediction consistency across confidence-filtered augmented views.",
      takeawayHtml:
        "<strong>Takeaway:</strong> Freezing both vision and text backbones while tuning only soft prompt vectors over top-$\\rho$ low-entropy augmentations unlocks zero-shot adaptation on a single test sample in 1 gradient step.",
      toc: [
        { id: "single-sample-setup", label: "Zero-Shot Single-Instance Setup" },
        { id: "confidence-selection", label: "Confidence-Filtered Marginal Entropy" },
        { id: "context-shift", label: "Generalization Across Shifts & Prompts" },
        { id: "craft-merits", label: "Merit Audit: Clean Formulation & Simplicity" }
      ],
      marginNotes: [
        {
          title: "Merit · Simplicity",
          body: "Zero backbone modifications, zero source samples, and episodic single-image reset: one of the cleanest baseline architectures in the entire VLM-TTA literature."
        },
        {
          title: "Merit · Experiments",
          body: "Evaluates both natural distribution shifts (ImageNet-A/R/V2/Sketch) and 10 fine-grained cross-dataset benchmarks, establishing the standard evaluation protocol for VLM TTA."
        }
      ],
      sectionsHtml: `
        <h2 id="single-sample-setup">Zero-Shot Single-Instance Setup</h2>
        <p>
          Hand-crafted prompts in CLIP are brittle under domain shifts, while supervised prompt tuning (CoOp) requires labeled target shots and often overfits to base classes. TPT asks whether a vision-language model can <strong>tailor its text prompt dynamically to each individual test image $x_{\\mathrm{test}}$</strong> at inference time, resetting episodically afterward.
        </p>

        <h2 id="confidence-selection">Confidence-Filtered Marginal Entropy</h2>
        <p>
          For a single test input $x_{\\mathrm{test}}$, TPT generates $N = 64$ random augmented views $\\{\\mathcal{A}_i(x_{\\mathrm{test}})\\}_{i=1}^N$. Because aggressive random crops may miss the foreground object, TPT retains only the top-$\\rho$ percentile views with the lowest self-entropy ($H(p_i) \\le \\tau$) and minimizes the <strong>marginal entropy of their averaged class distribution</strong> with respect to soft prompt tokens $\\boldsymbol{v}$:
        </p>
        <div class="math-block">
          $$\\mathcal{L}_{\\mathrm{TPT}}(\\boldsymbol{v}) = H\\!\\left( \\frac{1}{\\sum_{i=1}^N \\mathbb{I}[H(p_{\\boldsymbol{v}}(\\mathcal{A}_i(x))) \\le \\tau]} \\sum_{i=1}^{N} \\mathbb{I}\\big[H(p_{\\boldsymbol{v}}(\\mathcal{A}_i(x))) \\le \\tau\\big] \\, p_{\\boldsymbol{v}}\\big(\\mathcal{A}_i(x)\\big) \\right)$$
        </div>
        <p>
          Minimizing the entropy of the <em>average</em> prediction simultaneously encourages sharp individual predictions and cross-view consistency across valid crops.
        </p>

        <h2 id="context-shift">Generalization Across Shifts & Prompts</h2>
        <p>
          Just a single AdamW step on the prompt embeddings substantially boosts CLIP accuracy on ImageNet-A (+6.8% on ViT-B/16) and unseen fine-grained datasets, and composes seamlessly atop learned CoOp/CoCoOp initializations.
        </p>

        <h2 id="craft-merits">Merit Audit: Clean Formulation & Simplicity</h2>
        <ul>
          <li><strong>Foundational Baseline Status:</strong> Because the formulation is minimal and self-contained, TPT became the foundational benchmark paper cited by nearly all subsequent VLM test-time adaptation works.</li>
        </ul>
      `
    },
    zh: {
      pubDate: "2022.12",
      title: "面向视觉语言模型零样本泛化的测试时提示微调 (TPT)",
      institution: "马里兰大学 (UMD) · 英伟达 (NVIDIA) · 加州理工 (Caltech) · ASU",
      summaryHtml:
        "开创了视觉语言大模型（如 CLIP）上的<strong>单样本测试时提示微调（Test-Time Prompt Tuning）</strong>范式。无需任何标注样本或测试批队列，仅针对<strong>单张无标签测试图像</strong>生成多视角随机增强并筛选低熵高置信视图，通过一步最小化平均边缘预测熵在线定制专属文本提示向量。",
      takeawayHtml:
        "<strong>Takeaway：</strong>冻结双塔主干、仅在置顶低熵增强视图上对轻量级文本软提示做一步边缘熵最小化，既强制了多视角预测一致性，又彻底规避了随机裁剪引入的背景噪声。",
      toc: [
        { id: "single-sample-setup", label: "单样本即时定制提示词的问题设定" },
        { id: "confidence-selection", label: "置信度过滤与边缘分布熵最小化" },
        { id: "context-shift", label: "跨分布偏移与细粒度泛化表现" },
        { id: "craft-merits", label: "写作亮点复盘：极简范式与评测标准" }
      ],
      marginNotes: [
        {
          title: "优点标注 · Simplicity",
          body: "方法极其干净优雅：不改双塔权重、不存历史队列、测完单张即重置，以最小工程复杂度开辟了 VLM-TTA 这一热门子方向。"
        },
        {
          title: "优点标注 · Experiments",
          body: "同时打通自然分布偏移（ImageNet-A/R/V2/Sketch）与 10 个细粒度跨数据集零样本基准，后续几乎所有视觉语言 TTA 论文都沿用了这套实验协议。"
        }
      ],
      sectionsHtml: `
        <h2 id="single-sample-setup">单样本即时定制提示词的问题设定</h2>
        <p>
          CLIP 的手工静态提示词在分布外场景下十分脆弱，而有监督提示微调（如 CoOp）不仅依赖目标域标注样本，还容易过拟合基类并损害泛化性。TPT 提出了一个极简设定：<strong>能否在推理期仅为当前这一张测试图像 $x_{\\mathrm{test}}$ 即时微调出最契合的连续文本提示向量 $\\boldsymbol{v}$</strong>，并在预测结束后立即复位？
        </p>

        <h2 id="confidence-selection">置信度过滤与边缘分布熵最小化</h2>
        <p>
          针对单张测试图 $x_{\\mathrm{test}}$，TPT 随机生成 $N = 64$ 个数据增强视图 $\\{\\mathcal{A}_i(x_{\\mathrm{test}})\\}_{i=1}^N$。由于随机裁剪可能截丢主体目标而产生噪声视图，TPT 先通过置信度阈值仅保留预测熵最低的前 $\\rho$ 比例视图（$H(p_i) \\le \\tau$），随后关于提示词嵌入 $\\boldsymbol{v}$ 最小化<strong>高置信视图平均预测分布的边缘熵</strong>：
        </p>
        <div class="math-block">
          $$\\mathcal{L}_{\\mathrm{TPT}}(\\boldsymbol{v}) = H\\!\\left( \\frac{1}{\\sum_{i=1}^N \\mathbb{I}[H(p_{\\boldsymbol{v}}(\\mathcal{A}_i(x))) \\le \\tau]} \\sum_{i=1}^{N} \\mathbb{I}\\big[H(p_{\\boldsymbol{v}}(\\mathcal{A}_i(x))) \\le \\tau\\big] \\, p_{\\boldsymbol{v}}\\big(\\mathcal{A}_i(x)\\big) \\right)$$
        </div>
        <p>
          这一目标函数的精妙之处在于：最小化平均分布的熵，等价于同时要求单视图预测高置信且多视图之间预测类别高度一致。
        </p>

        <h2 id="context-shift">跨分布偏移与细粒度泛化表现</h2>
        <p>
          仅需在文本端执行一步梯度更新（文本分支对同一提示词只需前向一次即可与 64 个视觉特征做点积，计算开销可控），就能在 ImageNet-A 等高难对抗自然偏移集上带来显著增益。
        </p>

        <h2 id="craft-merits">写作亮点复盘：极简范式与评测标准</h2>
        <ul>
          <li><strong>开山基线式审美：</strong>好工作往往不需要堆砌五六个损失项，把“置信度过滤 + 边缘熵”两个核心动作做到极致，并确立清晰的评测基准，论文生命力极强。</li>
        </ul>
      `
    },
    bibtex: `@inproceedings{shu2022tpt,
  title={Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models},
  author={Shu, Manli and Nie, Weili and Huang, De-An and Yu, Zhiding and Goldstein, Tom and Anandkumar, Anima and Xiao, Chaowei},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  volume={35},
  pages={14274--14289},
  year={2022}
}`
  }
];

---
slug: high-dim-synthetic-data-selection
method: SynData-Cov
teaser_en: "High-dimensional RMT proof: mean shift is irrelevant, second-order covariance matching is optimal"
teaser_zh: "高维随机矩阵理论严格证明：合成数据一阶均值偏移无关，二阶特征协方差对齐最优"
venue: ICLR 2026 Oral
venue_tag: ICLR
year: 2026
pub_sort: 2025-10
read_date: 2026-12-06
authors: Parham Rezaei, Filip Kovačević, Francesco Locatello, Marco Mondelli
paper_url: https://arxiv.org/abs/2510.08123
figure: ""
topics: [Synthetic Data, Theory, CV, LLM]
merits: [novelty, theory, introduction]
---

<!-- === EN === -->
title: "High-Dimensional Analysis of Synthetic Data Selection"
pub_date: "Oct 2025"
institution: "Institute of Science and Technology Austria (ISTA)"

> **Summary:** Investigates which statistical properties of synthetic data actually govern downstream generalization when mixed with real data. Using high-dimensional random matrix asymptotics, the authors prove a striking dichotomy: **mean shift has zero impact on test risk** under standard normalization, whereas **matching target covariance is provably optimal**.
>
> **Takeaway:** Stop filtering synthetic data purely for visual fidelity or mean prototype proximity; matching second-order feature covariance transfers cleanly from high-dimensional linear theory to Diffusion/GAN subsets on ResNets and Transformers.

<!-- margin: Merit · Introduction | Opens by contrasting rapid generative progress against the lack of principled selection criteria, framing a crisp mathematical question within three paragraphs. -->
<!-- margin: Merit · Novelty & Theory | Derives exact asymptotic excess risk across both under- and over-parameterized regimes via random matrix theory, yielding a counter-intuitive design rule. -->

## The Synthetic Data Paradox
Modern generative models synthesize photorealistic images and fluent text, yet naively augmenting real datasets with synthetic samples frequently degrades downstream generalization. Heuristic filters focus on individual sample quality or class-prototype similarity, leaving open **which distributional moment actually controls test error**.

## Mean Shift vs. Covariance Shift
Studying high-dimensional regression trained on $n_{\mathrm{real}}$ target samples and $n_{\mathrm{syn}}$ synthetic samples as $d, n \to \infty$ proportionally, the authors isolate two distributional discrepancies between synthetic features $x_{\mathrm{syn}} \sim (\boldsymbol{\mu}_{\mathrm{syn}}, \boldsymbol{\Sigma}_{\mathrm{syn}})$ and target real data $x_{\mathrm{real}} \sim (\boldsymbol{\mu}_{\mathrm{real}}, \boldsymbol{\Sigma}_{\mathrm{real}})$:

$$
\Delta \boldsymbol{\mu} = \boldsymbol{\mu}_{\mathrm{syn}} - \boldsymbol{\mu}_{\mathrm{real}}, \qquad \Delta \boldsymbol{\Sigma} = \boldsymbol{\Sigma}_{\mathrm{syn}} - \boldsymbol{\Sigma}_{\mathrm{real}}
$$

Remarkably, under natural feature normalizations, **the asymptotic generalization error is completely invariant to $\Delta \boldsymbol{\mu}$**, while $\Delta \boldsymbol{\Sigma}$ directly governs excess risk in both under-parameterized and over-parameterized regimes. Minimizing test error uniquely requires **$\boldsymbol{\Sigma}_{\mathrm{syn}} = \boldsymbol{\Sigma}_{\mathrm{real}}$**.

## Covariance Matching Algorithm
Guided by theory, the authors extract pretrained embeddings and greedily select a synthetic subset whose empirical feature covariance aligns with the small real training split. This parameter-light procedure consistently matches or beats complex selection baselines across CIFAR-10, ImageNet-100, RxRx1, StyleGAN2, PixArt-$\alpha$, and Stable Diffusion.

## Why Introduction & Theory Shine
- **Exemplary Introduction:** Avoids vague hype around synthetic data and immediately pins down a falsifiable statistical question.
- **Theory-to-Practice Bridge:** Instead of leaving random-matrix formulas as purely descriptive, the paper turns the exact optimality condition into a dead-simple selection rule validated on non-linear backbones.

<!-- === ZH === -->
title: "合成数据筛选的高维统计理论分析 (High-Dimensional Analysis of Synthetic Data Selection)"
pub_date: "2025.10"
institution: "奥地利科学技术研究所 (ISTA)"

> **Summary:** 从高维随机矩阵渐近理论出发，剖析真实数据与合成数据混合训练时究竟什么统计性质决定了测试泛化误差。论文严格证明了一个极具反直觉的结论：在常规归一化下，**合成数据的均值偏移完全不影响泛化误差**，而**匹配目标真实分布的协方差矩阵才是理论最优准则**。
>
> **Takeaway:** 筛选生成数据时只盯单样本逼真度或类中心距离是次优的，二阶特征协方差对齐（Covariance Matching）不仅在线性高维区严格最优，迁移到扩散模型与深度网络微调同样简洁强悍。

<!-- margin: 优点标注 · Introduction | 开篇三段直接点破“生成样本越像真实样本越好”的模糊经验主义，迅速收束到可严格证明的统计矩问题，极具顶会 Oral 范本价值。 -->
<!-- margin: 优点标注 · Novelty & Theory | 同时覆盖欠参数化与过参数化高维极限，把复杂的随机矩阵不动点方程提炼为一句清晰的工程指导原则。 -->

## 合成数据混合训练的核心疑问
尽管现代生成模型合成的样本高度逼真，但将其直接混入真实训练集往往无法稳定降低测试误差。现有启发式筛选多关注单样本置信度或与类中心均值的距离，却始终未回答**合成分布的哪一阶统计量真正控制下游泛化风险**。

## 均值偏移无关性与协方差最优性
作者在高维比例极限（$d, n \to \infty$）下分析真实样本与合成样本混合训练的精确泛化风险，将分布差异拆解为一阶均值偏移与二阶协方差偏移：

$$
\Delta \boldsymbol{\mu} = \boldsymbol{\mu}_{\mathrm{syn}} - \boldsymbol{\mu}_{\mathrm{real}}, \qquad \Delta \boldsymbol{\Sigma} = \boldsymbol{\Sigma}_{\mathrm{syn}} - \boldsymbol{\Sigma}_{\mathrm{real}}
$$

理论推导证明：在自然的特征归一化条件下，**一阶均值偏移 $\Delta \boldsymbol{\mu}$ 对渐近测试误差没有任何影响**；相反，二阶协方差失配 $\Delta \boldsymbol{\Sigma}$ 直接决定了超额风险，且无论在欠参数化还是过参数化区间，令 **$\boldsymbol{\Sigma}_{\mathrm{syn}} = \boldsymbol{\Sigma}_{\mathrm{real}}$** 均为最小化泛化误差的最优选择。

## 特征协方差匹配筛选算法
基于上述定理，论文提出在特征空间直接筛选经验协方差最贴近真实训练集的合成子集。这一极简策略在从头训练、知识蒸馏与微调场景下，跨 ResNet、Transformer 以及 Stable Diffusion、PixArt-$\alpha$ 等多种生成器全面优于复杂筛选基线。

## 写作亮点复盘：引言与理论落地
- **Introduction 写法值得精读：** 不堆砌冗长背景，第一页即抛出反直觉核心发现（Mean shift does not matter, Covariance matching is optimal），审稿人一眼就能抓住贡献上限。
- **理论与实验闭环极佳：** 很多理论文章止步于高斯假设，本文专门设计了跨越五种生成模型与视觉基准的实证桥梁，彻底打消了高维线性假设的迁移顾虑。

```bibtex
@inproceedings{rezaei2026highdimensional,
  title={High-Dimensional Analysis of Synthetic Data Selection},
  author={Rezaei, Parham and Kova{\v{c}}evi{\'c}, Filip and Locatello, Francesco and Mondelli, Marco},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2026}
}
```

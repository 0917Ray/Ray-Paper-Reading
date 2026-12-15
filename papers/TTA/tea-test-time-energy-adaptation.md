---
slug: tea-test-time-energy-adaptation
method: TEA
teaser_en: "Energy-based reinterpretation of classifier logits & SGLD marginal test energy alignment"
teaser_zh: "从基于能量的模型（EBM）重构分类器 logits，通过 SGLD 朗之万采样对齐测试域边缘分布"
venue: CVPR 2024
venue_tag: CVPR
year: 2024
pub_sort: 2024-06
read_date: 2026-12-04
authors: Yige Yuan, Bingbing Xu, Liang Hou, Fei Sun, Huawei Shen, Xueqi Cheng
paper_url: https://arxiv.org/abs/2311.14402
figure: ""
topics: [TTA, TTT, CV, EBM]
merits: [novelty, figure, theory]
---

<!-- === EN === -->
title: "TEA: Test-Time Energy Adaptation"
pub_date: "Jun 2024"
institution: "ICT, Chinese Academy of Sciences · Kuaishou · UCAS"

> **Summary:** Reframes discriminative test-time adaptation from an **energy-based generative perspective**. Instead of minimizing prediction entropy alone (which suffers from overconfident miscalibration under covariate shift), TEA reinterprets classifier logits as an **Energy-Based Model** and aligns marginal energy with incoming test data via Contrastive Divergence.
>
> **Takeaway:** Entropy minimization only sharpens decision boundaries $p(y|x)$ blindly, whereas lowering free energy $E_\theta(x)$ directly equips the classifier with marginal target-distribution perception $p_\theta(x)$.

<!-- margin: Merit · Novelty | Bridges Grathwohl et al.'s Joint Energy-Based Model (JEM) into source-free Test-Time Adaptation, solving calibration collapse from first principles. -->
<!-- margin: Merit · Figure Design | The 2D energy-landscape contour plots comparing Tent vs. TEA visually explain why entropy minimization over-confidently misclassifies OOD samples. -->

## Blindness of Conditional Entropy
Mainstream TTA methods such as Tent adapt normalization parameters by minimizing conditional prediction entropy $H(p_\theta(y|x))$. Yet under severe covariate shifts, **optimizing $p_\theta(y|x)$ without modeling marginal $p_\theta(x)$** pushes out-of-distribution inputs deep into wrong decision regions with dangerously high confidence.

## Classifier as an Energy-Based Model
Without changing the pretrained classifier architecture $f_\theta: \mathbb{R}^D \to \mathbb{R}^K$, TEA expresses the marginal density $p_\theta(x) = \exp(-E_\theta(x)) / Z(\theta)$ via the Helmholtz free energy over logits:

$$
E_\theta(x) = -T \log \sum_{y=1}^{K} \exp\!\left(\frac{f_\theta(x)[y]}{T}\right)
$$

## Contrastive Divergence with SGLD
To maximize log-likelihood on unlabeled test batches $x_{\mathrm{test}}$ without computing the intractable partition function $Z(\theta)$, TEA estimates the log-likelihood gradient via Contrastive Divergence:

$$
\nabla_\theta \log p_\theta(x_{\mathrm{test}}) = -\nabla_\theta E_\theta(x_{\mathrm{test}}) + \mathbb{E}_{x^- \sim p_\theta(x)}\big[\nabla_\theta E_\theta(x^-)\big]
$$

Negative fantasy samples $x^-$ are synthesized on-the-fly via short-run **Stochastic Gradient Langevin Dynamics (SGLD)**, pulling energy down on real target inputs while pushing energy up on hallucinated low-energy regions.

## Merit Audit: Novelty & Visual Figures
- **Exemplary Figure Craft:** Toy 2D decision-boundary + energy-contour visualizations make an abstract probabilistic gap immediately intuitive before presenting benchmark tables.
- **Trade-off to Note:** Running inner-loop SGLD Langevin steps introduces extra backward passes wrt inputs $x$, trading test-time compute for markedly stronger calibration and accuracy.

<!-- === ZH === -->
title: "TEA：测试时能量自适应 (TEA: Test-Time Energy Adaptation)"
pub_date: "2024.06"
institution: "中科院计算所 (ICT, CAS) · 快手科技 · 中国科学院大学"

> **Summary:** 跳出传统测试时自适应仅优化条件预测熵 $p(y|x)$ 的局限，创新性地将预训练判别式分类器重构为**基于能量的模型（EBM）**。通过**对比散度与朗之万动力学采样**对齐测试集边缘分布 $p_\theta(x)$，显著缓解了协变量偏移下的过度自信校准崩溃。
>
> **Takeaway:** 单纯最小化条件熵只是盲目推高预测置信度，而直接压低目标测试样本的自由能 $E_\theta(x)$ 才能让分类器真正感知目标域的边缘特征分布。

<!-- margin: 优点标注 · Novelty | 巧妙引入联合能量模型（JEM）思想，在不改动分类网络结构与源域训练流程的前提下，为无源测试时自适应补齐了生成式边缘分布视角。 -->
<!-- margin: 优点标注 · Figure | 原论文中的二维能量等高线与决策边界对比图极为惊艳，一眼看清为何熵最小化会把偏移样本推向错误高置信区域，非常值得画图时参考。 -->

## 传统条件熵最小化的校准盲区
以 Tent 为代表的主流 TTA 方法通过最小化条件预测熵 $H(p_\theta(y|x))$ 更新归一化层参数。但在剧烈协变量偏移下，**只压缩条件不确定性而缺乏对输入边缘分布 $p_\theta(x)$ 的感知**，极易放大确认偏误（Confirmation Bias），导致模型对分布外错判样本给出极高置信度。

## 将判别分类器转化为能量模型
无需修改预训练分类器结构 $f_\theta: \mathbb{R}^D \to \mathbb{R}^K$，TEA 利用分类对数几率（Logits）直接定义边缘分布自由能函数：

$$
E_\theta(x) = -T \log \sum_{y=1}^{K} \exp\!\left(\frac{f_\theta(x)[y]}{T}\right)
$$

## 基于朗之万采样的对比散度更新
为在无标签测试批数据 $x_{\mathrm{test}}$ 上最大化边缘对数似然并绕开配分函数 $Z(\theta)$，TEA 采用对比散度（Contrastive Divergence）估计梯度：

$$
\nabla_\theta \log p_\theta(x_{\mathrm{test}}) = -\nabla_\theta E_\theta(x_{\mathrm{test}}) + \mathbb{E}_{x^- \sim p_\theta(x)}\big[\nabla_\theta E_\theta(x^-)\big]
$$

其中负样本 $x^-$ 通过短步数**随机梯度朗之万动力学（SGLD）**在线合成：第一项压低真实测试样本的能量，第二项抬高模型幻觉区的能量，从而使能量曲面贴合目标测试流形。

## 写作亮点复盘：视角创新与配图设计
- **Figure 极具教学美感：** 用直观的玩具分布等高线图把抽象的配分函数与校准误差可视化，先建立几何直觉再给公式，阅读顺畅度极高。
- **工程代价权衡：** 内循环 SGLD 需要对输入图像求梯度并迭代多步，测试期延迟高于单步熵最小化，属于典型的以测试时算力换取分布感知与校准鲁棒性。

```bibtex
@inproceedings{yuan2024tea,
  title={TEA: Test-time Energy Adaptation},
  author={Yuan, Yige and Xu, Bingbing and Hou, Liang and Sun, Fei and Shen, Huawei and Cheng, Xueqi},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)},
  pages={23901--23911},
  year={2024}
}
```

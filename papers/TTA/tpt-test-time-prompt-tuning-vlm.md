---
slug: tpt-test-time-prompt-tuning-vlm
method: TPT
teaser_en: "Single-image test-time soft prompt tuning for CLIP via confidence-filtered marginal entropy"
teaser_zh: "单张测试图像多视图置信度筛选与边缘熵最小化，零样本在线微调 CLIP 连续文本提示"
venue: NeurIPS 2022
venue_tag: NeurIPS
year: 2022
pub_sort: 2022-12
read_date: 2026-11-26
authors: Manli Shu, Weili Nie, De-An Huang, Zhiding Yu, Tom Goldstein, Anima Anandkumar, Chaowei Xiao
paper_url: https://arxiv.org/abs/2209.07511
figure: ""
topics: [TTA, TTT, VLM, CV]
merits: [simplicity, novelty, experiments]
---

<!-- === EN === -->
title: "Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models"
pub_date: "Dec 2022"
institution: "University of Maryland · NVIDIA · Caltech · ASU"

> **Summary:** Pioneers single-instance test-time prompt tuning (**TPT**) for pretrained vision-language models such as CLIP. Given **only a single unlabeled test image** without any training data or batch queue, TPT adapts learnable text context prompts on-the-fly by enforcing prediction consistency across confidence-filtered augmented views.
>
> **Takeaway:** Freezing both vision and text backbones while tuning only soft prompt vectors over top-$\rho$ low-entropy augmentations unlocks zero-shot adaptation on a single test sample in 1 gradient step.

<!-- margin: Merit · Simplicity | Zero backbone modifications, zero source samples, and episodic single-image reset: one of the cleanest baseline architectures in the entire VLM-TTA literature. -->
<!-- margin: Merit · Experiments | Evaluates both natural distribution shifts (ImageNet-A/R/V2/Sketch) and 10 fine-grained cross-dataset benchmarks, establishing the standard evaluation protocol for VLM TTA. -->

## Zero-Shot Single-Instance Setup
Hand-crafted prompts in CLIP are brittle under domain shifts, while supervised prompt tuning (CoOp) requires labeled target shots and often overfits to base classes. TPT asks whether a vision-language model can **tailor its text prompt dynamically to each individual test image $x_{\mathrm{test}}$** at inference time, resetting episodically afterward.

## Confidence-Filtered Marginal Entropy
For a single test input $x_{\mathrm{test}}$, TPT generates $N = 64$ random augmented views $\{\mathcal{A}_i(x_{\mathrm{test}})\}_{i=1}^N$. Because aggressive random crops may miss the foreground object, TPT retains only the top-$\rho$ percentile views with the lowest self-entropy ($H(p_i) \le \tau$) and minimizes the **marginal entropy of their averaged class distribution** with respect to soft prompt tokens $\boldsymbol{v}$:

$$
\mathcal{L}_{\mathrm{TPT}}(\boldsymbol{v}) = H\!\left( \frac{1}{\sum_{i=1}^N \mathbb{I}[H(p_{\boldsymbol{v}}(\mathcal{A}_i(x))) \le \tau]} \sum_{i=1}^{N} \mathbb{I}\big[H(p_{\boldsymbol{v}}(\mathcal{A}_i(x))) \le \tau\big] \, p_{\boldsymbol{v}}\big(\mathcal{A}_i(x)\big) \right)
$$

Minimizing the entropy of the *average* prediction simultaneously encourages sharp individual predictions and cross-view consistency across valid crops.

## Generalization Across Shifts & Prompts
Just a single AdamW step on the prompt embeddings substantially boosts CLIP accuracy on ImageNet-A (+6.8% on ViT-B/16) and unseen fine-grained datasets, and composes seamlessly atop learned CoOp/CoCoOp initializations.

## Merit Audit: Clean Formulation & Simplicity
- **Foundational Baseline Status:** Because the formulation is minimal and self-contained, TPT became the foundational benchmark paper cited by nearly all subsequent VLM test-time adaptation works.

<!-- === ZH === -->
title: "面向视觉语言模型零样本泛化的测试时提示微调 (TPT)"
pub_date: "2022.12"
institution: "马里兰大学 (UMD) · 英伟达 (NVIDIA) · 加州理工 (Caltech) · ASU"

> **Summary:** 开创了视觉语言大模型（如 CLIP）上的**单样本测试时提示微调（Test-Time Prompt Tuning）**范式。无需任何标注样本或测试批队列，仅针对**单张无标签测试图像**生成多视角随机增强并筛选低熵高置信视图，通过一步最小化平均边缘预测熵在线定制专属文本提示向量。
>
> **Takeaway:** 冻结双塔主干、仅在置顶低熵增强视图上对轻量级文本软提示做一步边缘熵最小化，既强制了多视角预测一致性，又彻底规避了随机裁剪引入的背景噪声。

<!-- margin: 优点标注 · Simplicity | 方法极其干净优雅：不改双塔权重、不存历史队列、测完单张即重置，以最小工程复杂度开辟了 VLM-TTA 这一热门子方向。 -->
<!-- margin: 优点标注 · Experiments | 同时打通自然分布偏移（ImageNet-A/R/V2/Sketch）与 10 个细粒度跨数据集零样本基准，后续几乎所有视觉语言 TTA 论文都沿用了这套实验协议。 -->

## 单样本即时定制提示词的问题设定
CLIP 的手工静态提示词在分布外场景下十分脆弱，而有监督提示微调（如 CoOp）不仅依赖目标域标注样本，还容易过拟合基类并损害泛化性。TPT 提出了一个极简设定：**能否在推理期仅为当前这一张测试图像 $x_{\mathrm{test}}$ 即时微调出最契合的连续文本提示向量 $\boldsymbol{v}$**，并在预测结束后立即复位？

## 置信度过滤与边缘分布熵最小化
针对单张测试图 $x_{\mathrm{test}}$，TPT 随机生成 $N = 64$ 个数据增强视图 $\{\mathcal{A}_i(x_{\mathrm{test}})\}_{i=1}^N$。由于随机裁剪可能截丢主体目标而产生噪声视图，TPT 先通过置信度阈值仅保留预测熵最低的前 $\rho$ 比例视图（$H(p_i) \le \tau$），随后关于提示词嵌入 $\boldsymbol{v}$ 最小化**高置信视图平均预测分布的边缘熵**：

$$
\mathcal{L}_{\mathrm{TPT}}(\boldsymbol{v}) = H\!\left( \frac{1}{\sum_{i=1}^N \mathbb{I}[H(p_{\boldsymbol{v}}(\mathcal{A}_i(x))) \le \tau]} \sum_{i=1}^{N} \mathbb{I}\big[H(p_{\boldsymbol{v}}(\mathcal{A}_i(x))) \le \tau\big] \, p_{\boldsymbol{v}}\big(\mathcal{A}_i(x)\big) \right)
$$

这一目标函数的精妙之处在于：最小化平均分布的熵，等价于同时要求单视图预测高置信且多视图之间预测类别高度一致。

## 跨分布偏移与细粒度泛化表现
仅需在文本端执行一步梯度更新（文本分支对同一提示词只需前向一次即可与 64 个视觉特征做点积，计算开销可控），就能在 ImageNet-A 等高难对抗自然偏移集上带来显著增益。

## 写作亮点复盘：极简范式与评测标准
- **开山基线式审美：** 好工作往往不需要堆砌五六个损失项，把“置信度过滤 + 边缘熵”两个核心动作做到极致，并确立清晰的评测基准，论文生命力极强。

```bibtex
@inproceedings{shu2022tpt,
  title={Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models},
  author={Shu, Manli and Nie, Weili and Huang, De-An and Yu, Zhiding and Goldstein, Tom and Anandkumar, Anima and Xiao, Chaowei},
  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},
  volume={35},
  pages={14274--14289},
  year={2022}
}
```

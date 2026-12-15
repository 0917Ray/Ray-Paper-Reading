---
slug: sar-stable-tta-dynamic-wild
method: SAR
teaser_en: "Batch-agnostic GN/LN + reliable sample filtering & SAM flat-minima adaptation in wild streams"
teaser_zh: "批次无关归一化（GN/LN）结合低熵可靠样本筛选与 SAM 平坦极小值优化，攻克动态开放流坍缩"
venue: ICLR 2023 Oral
venue_tag: ICLR
year: 2023
pub_sort: 2023-05
read_date: 2026-11-30
authors: Shuaicheng Niu, Jiaxiang Wu, Yifan Zhang, Zhiquan Wen, Yaofo Chen, Peilin Zhao, Mingkui Tan
paper_url: https://arxiv.org/abs/2302.12400
figure: ""
topics: [TTA, CV]
merits: [introduction, experiments, novelty]
---

<!-- === EN === -->
title: "Towards Stable Test-Time Adaptation in Dynamic Wild World"
pub_date: "May 2023"
institution: "South China University of Technology (SCUT) · Tencent AI Lab · NUS"

> **Summary:** Systematically diagnoses why prior TTA methods silently collapse in realistic **wild test streams** featuring mixed domain shifts, batch size = 1, and online label imbalance. Proposes **SAR (Sharpness-Aware and Reliable)** entropy minimization on batch-agnostic norms with automatic collapse recovery.
>
> **Takeaway:** BatchNorm statistics are toxic under single-sample or imbalanced wild streams; pairing GroupNorm/LayerNorm with high-entropy sample filtering and SAM flat-minima optimization makes online TTA genuinely deployable.

<!-- margin: Merit · Introduction | Masterclass in problem-driven writing: exposes the unrealistic hidden assumptions of standard TTA benchmarks (large i.i.d. single-shift batches) right in Section 1. -->
<!-- margin: Merit · Experiments | Constructs thorough diagnostic ablations isolating gradient norms of noisy samples and comparing BN, GN, and LN behaviors under online imbalance. -->

## Three Practical Killers in Wild TTA
Standard TTA evaluations quietly assume large, class-balanced batches drawn from a single stationary corruption. SAR demonstrates that real-world deployment violates all three assumptions simultaneously: **(1) mixed concurrent distribution shifts**, **(2) tiny or single-instance test batches**, and **(3) temporally correlated, imbalanced label streams**.

## Why BatchNorm Fails & Norm Choice
Empirical diagnosis shows that test-time BatchNorm estimation degrades catastrophically under batch size 1 or online label skew. Switching to batch-agnostic **GroupNorm (ResNet) or LayerNorm (ViT)** avoids batch-statistic bias, yet online entropy minimization on GN/LN models turns out to be far more prone to **trivial constant-output collapse** caused by large-gradient noisy samples.

## Sharpness-Aware Reliable Minimization
To prevent noisy outliers from dominating online updates on GN/LN backbones, SAR filters out high-entropy unreliable samples ($H(\hat{y}(x; \theta)) \ge E_0$) and optimizes a **flatness-seeking minimax objective** around perturbation radius $\rho$:

$$
\min_{\theta} \max_{\|\boldsymbol{\epsilon}\|_2 \le \rho} \sum_{x \in \mathcal{B}} \mathbb{I}\!\big[H(\hat{y}(x; \theta)) < E_0\big] \cdot H\!\big(\hat{y}(x; \theta + \boldsymbol{\epsilon})\big)
$$

Paired with a lightweight moving-average entropy monitor that resets weights if collapse is detected, SAR sustains stable adaptation over long, non-stationary wild streams.

## Merit Audit: Problem Motivation & Diagnosis
- **Exemplary Introduction & Empirical Diagnosis:** Every algorithmic component (GN/LN switch $\to$ reliable margin filter $\to$ SAM flat basin $\to$ recovery) is motivated by a concrete failure experiment rather than ad-hoc module stacking.

<!-- === ZH === -->
title: "面向动态真实开放世界的稳定测试时自适应 (SAR)"
pub_date: "2023.05"
institution: "华南理工大学 (SCUT) · 腾讯 AI Lab · 新加坡国立大学 (NUS)"

> **Summary:** 犀利剖析了传统测试时自适应在真实动态开放场景（**多域混合偏移、单样本小批量、在线类别极度不均衡**）下频繁坍缩的根源。系统性验证了归一化层的影响，并提出结合低熵可靠样本筛选、**锐度感知平坦极小值优化（SAM）**与崩溃自动重置的 SAR 算法。
>
> **Takeaway:** BatchNorm 在单样本或类别偏斜流下必然失效，而换用 GroupNorm / LayerNorm 后必须抑制高噪声大梯度离群样本，将其引导至损失平坦区才能实现长周期稳定在线自适应。

<!-- margin: 优点标注 · Introduction | 问题驱动型论文的教科书级引言：直接戳破理想实验室基准（大 Batch、单一噪声、均匀类别）与真实部署流的巨大鸿沟，立意高度瞬间拉开。 -->
<!-- margin: 优点标注 · Experiments | 不是盲目堆加模块，而是先做诊断实验发现“GN/LN 虽不怕小批量但极易被大梯度噪声样本带崩”，再针对性引入平坦极小值优化，因果链条严丝合缝。 -->

## 真实开放场景搞垮传统 TTA 的三大杀手
早期 TTA 基准默认每个测试批次包含大量独立同分布、类别均衡且来自单一固定损坏类型的图像。本文指出真实动态流同时面临三大严苛挑战：**（1）多种分布偏移混合并存**、**（2）测试批量极小甚至为单样本**、以及**（3）在线标签分布随时间剧烈偏斜**。

## 归一化层诊断：为何换掉 BN 后仍会坍缩
实验诊断显示，依赖批统计量的 BatchNorm 在单样本与类别不均衡下严重失真；改用不依赖批统计的 **GroupNorm 或 LayerNorm（如 ViT）**虽规避了统计偏差，但在无监督在线熵最小化中却更容易受高熵噪声样本的大梯度冲击，退化为所有输入均预测同一类别的**平凡坍缩解**。

## 锐度感知可靠熵最小化目标
针对上述诊断结论，SAR 首先剔除高不确定性离群样本（仅保留 $H(\hat{y}(x; \theta)) < E_0$），进而在参数邻域半径 $\rho$ 内求解**锐度感知极小极大目标**，使模型收敛到对大梯度噪声不敏感的平坦盆地：

$$
\min_{\theta} \max_{\|\boldsymbol{\epsilon}\|_2 \le \rho} \sum_{x \in \mathcal{B}} \mathbb{I}\!\big[H(\hat{y}(x; \theta)) < E_0\big] \cdot H\!\big(\hat{y}(x; \theta + \boldsymbol{\epsilon})\big)
$$

同时辅以轻量级滑动平均熵监控器，一旦检测到模型濒临坍缩即刻触发权重恢复，保障无限长测试流的长期稳定。

## 写作亮点复盘：痛点切入与诊断闭环
- **环环相扣的叙事逻辑：** 写改进型方法论文最忌讳“A+B+C 拼盘感”，SAR 每一小节都遵循“真实失效现象 $\to$ 梯度机理诊断 $\to$ 最小化干预设计”，是极佳的方法论写作模板。

```bibtex
@inproceedings{niu2023towards,
  title={Towards Stable Test-Time Adaptation in Dynamic Wild World},
  author={Niu, Shuaicheng and Wu, Jiaxiang and Zhang, Yifan and Wen, Zhiquan and Chen, Yaofo and Zhao, Peilin and Tan, Mingkui},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2023}
}
```

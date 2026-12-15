---
slug: example-paper-slug
method: ShortName
teaser_en: "Concise one-line core mechanism & theoretical insight"
teaser_zh: "一句话概括核心机制与理论/实验洞察"
venue: ICLR 2026
venue_tag: ICLR
year: 2026
pub_sort: 2026-01
read_date: 2026-12-06
authors: First Author, Second Author, Last Author
paper_url: https://arxiv.org/abs/xxxx.xxxxx
figure: ""
topics: [TTA, CV]
merits: [novelty, figure, introduction]
---

<!--
  使用说明：
  1. 复制本文件到对应分类子目录（如 papers/TTA/my-paper.md），文件名不以 _ 开头即可被自动收录。
  2. 如果有自己画的图或原论文截图，放入 figures/ 目录，上面 figure 填 "./figures/xxx.png"（或在正文里用 ![图注](./figures/xxx.png) 插入）。
  3. 数学公式直接按标准 LaTeX 单斜杠写（行内 $...$，独立块 $$...$$），无需双斜杠转义。
  4. 如果某篇暂时只想写中文或英文，只保留其中一个语言块即可，另一语言会自动回退显示。
-->

<!-- === EN === -->
title: "Paper Title in English"
pub_date: "Jan 2026"
institution: "University A · Lab B"

> **Summary:** One or two concise sentences summarizing the core problem and **key technical mechanism**.
>
> **Takeaway:** The single most transferable insight from reading this paper.

<!-- margin: Merit · Introduction | Why the introduction or framing of this paper is worth imitating. -->
<!-- margin: Merit · Figure | What makes Figure 1 / Figure 2 visually clear and effective. -->

## Core Problem
Write normal Markdown paragraphs here. Inline math like $x \in \mathbb{R}^d$ works out of the box.

$$
\mathcal{L}(\theta) = \mathbb{E}_{x \sim \mathcal{D}}\big[\ell(f_\theta(x))\big]
$$

## Key Takeaways
- **First point:** Details here.
- **Second point:** Details here.

<!-- === ZH === -->
title: "论文中文标题 (Paper Title)"
pub_date: "2026.01"
institution: "机构 A · 实验室 B"

> **Summary:** 用一两句话概括论文解决的核心问题与**最关键的方法机制**。
>
> **Takeaway:** 读完这篇论文最值得带走的一条核心启发。

<!-- margin: 优点标注 · Introduction | 记录这篇论文引言部分好在哪里，写论文时如何借鉴。 -->
<!-- margin: 优点标注 · Figure | 记录这篇论文哪张图画得好、配色或构图有什么巧思。 -->

## 核心问题与动机
这里直接写正常的 Markdown 段落，行内公式如 $x \in \mathbb{R}^d$ 正常单斜杠书写即可。

$$
\mathcal{L}(\theta) = \mathbb{E}_{x \sim \mathcal{D}}\big[\ell(f_\theta(x))\big]
$$

## 精读启发与局限
- **启发一：** 具体说明。
- **启发二：** 具体说明。

```bibtex
@inproceedings{author2026example,
  title={Paper Title in English},
  author={Author, First and Author, Second},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2026}
}
```

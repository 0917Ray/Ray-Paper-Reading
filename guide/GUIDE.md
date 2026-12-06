# Ray Paper Reading · 使用与维护指南 (Usage Guide)

本指南详细说明如何新增论文精读笔记、插入自绘配图、管理多维筛选标签（主题 / 优点 / 会议 / 年份），以及本地预览与自动发布到 GitHub Pages。

- **线上访问地址**：`https://0917ray.github.io/Ray-Paper-Reading/`
- **GitHub 仓库地址**：`https://github.com/0917Ray/Ray-Paper-Reading`

---

## 1. 仓库目录结构速览

```text
Ray-Paper-Reading/
├── guide/
│   └── GUIDE.md                 # 本使用与维护手册
├── papers/                      # 论文 Markdown 笔记主目录（按研究方向分子文件夹）
│   ├── _TEMPLATE.md             # 新增论文标准空白模板（以 _ 开头的文件会被编译器自动忽略）
│   ├── taxonomy.json            # 主题(Topic)、优点(Merit)双语名称及界面多语言词典
│   ├── TTA/                     # 示例分类文件夹：测试时自适应
│   │   ├── tea-test-time-energy-adaptation.md
│   │   ├── sar-stable-tta-dynamic-wild.md
│   │   └── tpt-test-time-prompt-tuning-vlm.md
│   └── Synthetic-Data/          # 示例分类文件夹：合成数据
│       └── high-dim-synthetic-data-selection.md
├── figures/                     # 存放自绘原理图或原论文关键配图（.png / .jpg / .svg / .webp）
├── scripts/
│   └── build.py                 # 零依赖编译脚本（将 papers/**/*.md 编译为网页数据并更新 README）
├── .github/workflows/
│   └── deploy.yml               # GitHub Actions：每次 push 自动运行 build.py 并部署网页
├── index.html                   # 网站骨架与字体/公式加载入口
├── styles.css                   # 素白冷瓷 (#FCFDFD) + 武大琉璃青 (#02797C) 样式系统
├── app.js                       # 四维联合筛选、排序、中英切换与前端路由逻辑
├── papers-data.js               # 由 scripts/build.py 自动生成的网页数据文件（无需手改）
└── README.md                    # 由 scripts/build.py 自动同步更新的仓库首页总表
```

---

## 2. 新增一篇论文的 3 步标准流程

### 第一步：复制模板到分类文件夹

在 `papers/` 下放入现有分类文件夹，或随时新建新的分类文件夹（如 `papers/LLM/`、`papers/VLM/`、`papers/CV/`）：

```bash
cp papers/_TEMPLATE.md papers/TTA/my-new-paper.md
```

> **注意**：文件名不要以 `_` 开头（`_` 开头专用于模板或草稿，编译脚本会自动跳过）。

---

### 第二步：填写文件顶部元数据（Frontmatter）

打开新建的 `.md` 文件，修改最顶部的 `--- ... ---` 区域：

```yaml
---
slug: tea-test-time-energy-adaptation     # 网页路由唯一标识（会生成 #/paper/<slug> 链接）
venue: CVPR 2024                          # 左轴显示的完整刊物名（如 ICLR 2026 Oral / NeurIPS 2025）
venue_tag: CVPR                           # 用于【会议筛选】的短名（如 ICLR / CVPR / NeurIPS / ICML / arXiv）
year: 2024                                # 用于【年份筛选】的四位年份
pub_sort: 2024-06                         # 用于【按发表时间排序】的年月（格式 YYYY-MM）
read_date: 2026-12-06                     # 阅读日期（格式 YYYY-MM-DD，默认按此倒序排列）
authors: First Author, Second Author      # 作者列表
paper_url: https://arxiv.org/abs/xxxx.xxxxx # 原论文链接
figure: ""                                # 可选主配图路径，如 "./figures/tea-overview.png"
topics: [TTA, TTT, CV]                    # 研究主题标签（可填多个，逗号分隔）
merits: [novelty, figure, introduction]   # 论文值得借鉴的优点标签（可填多个，不区分大小写）
---
```

---

### 第三步：编写正文、公式、页边批注与 BibTeX

文件主体通过 `<!-- === EN === -->` 和 `<!-- === ZH === -->` 分隔英文版与中文版内容：

````markdown
<!-- === EN === -->
title: "Paper Title in English"
pub_date: "Jun 2024"
institution: "University A · Research Lab B"

> **Summary:** 用 1~2 句话写列表页展示的核心简介，可用 **加粗** 突出关键机制。
>
> **Takeaway:** 写列表页与内页顶部高亮展示的一句话核心启发，支持行内公式 $E_\theta(x)$。

<!-- margin: Merit · Introduction | 右侧栏批注：记录这篇论文的引言好在哪里。 -->
<!-- margin: Merit · Figure | 右侧栏批注：记录哪张图构图清晰、写论文时值得模仿。 -->

## Section Heading 1
正文直接写标准 Markdown 即可。每个 `## 二级标题` 会自动提取生成右侧的 **Contents / 本篇大纲** 目录。

数学公式直接按标准单斜杠 LaTeX 书写（无需双斜杠转义）：
- 行内公式：$x \in \mathbb{R}^d$
- 独立公式块：

$$
\mathcal{L}(\theta) = \min_{\theta} \max_{\|\boldsymbol{\epsilon}\|_2 \le \rho} H\big(f_{\theta + \boldsymbol{\epsilon}}(x)\big)
$$

<!-- === ZH === -->
title: "论文中文标题 (English Title)"
pub_date: "2024.06"
institution: "机构 A · 实验室 B"

> **Summary:** 这里写纯中文视图下的核心简介，同样支持 **重点局部加粗**。
>
> **Takeaway:** 这里写中文版的一句话核心启发。

<!-- margin: 优点标注 · Introduction | 中文视图右侧栏显示的亮点复盘批注。 -->

## 核心动机与方法推导
这里写中文版正文段落与列表：
- **要点一：** 内容说明
- **要点二：** 内容说明

```bibtex
@inproceedings{key2026example,
  title={Paper Title},
  author={Author, A and Author, B},
  booktitle={ICLR},
  year={2026}
}
```
````

> **快速单语记录技巧**：如果某天时间紧只想先写中文笔记，可以只写 `<!-- === ZH === -->` 部分（甚至完全省略分隔符直接写正文），编译脚本会自动让英文视图回退显示中文内容，绝不会报错或留白。

---

## 3. 如何插入配图（支持两种方式）

将你自己绘制的原理图或原论文截图放入 `figures/` 目录（推荐 `.png`、`.svg` 或 `.webp` 格式）：

1. **方式一：同时作为列表右侧缩略图 + 内页顶部主图**
   在 `.md` 顶部 Frontmatter 中填写：
   ```yaml
   figure: "./figures/my-diagram.png"
   ```
   留空 `figure: ""` 时，列表页自动保持干净的双栏纯文字排版，不会出现任何占位框。

2. **方式二：在精读内页正文的任意段落之间插图**
   直接在 Markdown 正文中单独起一行使用标准图片语法（括号前的文字会自动渲染为图片下方的居中/左对齐图注）：
   ```markdown
   ![图 1：特征协方差匹配与均值偏移无关性示意](./figures/cov-matching.png)
   ```

---

## 4. 如何管理与新增筛选标签（Topic / Merit / Venue / Year）

网页支持 **4 个维度叠加筛选**：

| 维度 | 数据来源 | 如何新增自定义项 |
| :--- | :--- | :--- |
| **Topic（研究主题）** | `.md` 中的 `topics: [...]` | 直接在 `.md` 里填新词（如 `RL`、`Diffusion`）即可自动生效；若想配置中英不同译名，可在 `papers/taxonomy.json` 的 `"topics"` 数组中添加。 |
| **Merit（亮点优点）** | `.md` 中的 `merits: [...]` | 内置 `novelty`、`introduction`、`figure`、`theory`、`experiments`、`simplicity`；如需新增如 `related_work` 或 `ablation` 并附中文说明，可在 `papers/taxonomy.json` 的 `"merits"` 数组中添加。 |
| **Venue（发表会议）** | `.md` 中的 `venue_tag` | **全自动提取**：只要某篇论文填了如 `venue_tag: ICML`，筛选栏自动出现 `ICML`。 |
| **Year（发表年份）** | `.md` 中的 `year` | **全自动提取**：按年份从新到旧自动排列。 |

---

## 5. 本地预览与发布上线命令速查

### 本地编译与预览
每次新建或修改 `papers/` 下的 `.md` 后，在仓库根目录运行：

```bash
# 1. 编译所有 Markdown 笔记，自动刷新 papers-data.js 和 README.md
python3 scripts/build.py

# 2. 启动本地静态网页服务（浏览器打开 http://localhost:8000）
python3 -m http.server 8000
```

### 推送到 GitHub 自动上线
```bash
python3 scripts/build.py
git add .
git commit -m "docs: add note for <Paper Name>"
git push
```
> 即使你直接在 GitHub 网页端在线新建或修改 `papers/` 里的 `.md` 文件并点击 Commit，GitHub Actions 也会在云端自动执行 `python3 scripts/build.py` 并在约 30 秒内更新线上网站。

---

## 6. 让 AI 助手一键帮你录入新论文的口令模板

以后读到好论文，你可以直接把 PDF 或论文标题发给 AI 助手，复制下面这句话即可：

> 帮我阅读这篇论文，按照本仓库 `guide/GUIDE.md` 和 `papers/_TEMPLATE.md` 的格式规范，在 `papers/<分类目录>/` 下新增一篇中英双语精读 `.md` 笔记（核实准确的作者、机构、发表刊物与 BibTeX），主题标签标 `[...]`，优点标注 `[...]`，并运行 `python3 scripts/build.py` 更新索引。

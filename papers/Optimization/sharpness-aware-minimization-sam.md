---
slug: sharpness-aware-minimization-sam
method: SAM
teaser_en: "PAC-Bayes min-max neighborhood sharpness minimization via two-step dual-norm ascent"
teaser_zh: "基于 PAC-Bayes 泛化界构造邻域最坏损失极小极大目标，以对偶范数一步上升高效寻优平坦盆地"
venue: ICLR 2021
venue_tag: ICLR
year: 2021
pub_sort: 2020-10
read_date: 2026-11-05
authors: Pierre Foret, Ariel Kleiner, Hossein Mobahi, Behnam Neyshabur
paper_url: https://arxiv.org/abs/2010.01412
figure: "./figures/optimization/SAM.png"
topics: [Optimization, Landscape, Theory]
merits: [theory, simplicity, figure]
---

<!-- === EN === -->
title: "Sharpness-Aware Minimization for Efficiently Improving Generalization"
pub_date: "Oct 2020"
institution: "Google Research"

> **Summary:** Motivated by a PAC-Bayes generalization bound, SAM formulates training as a min-max objective that simultaneously minimizes empirical loss and **worst-case neighborhood sharpness**, solved efficiently via a dual-norm first-order perturbation and a Hessian-free gradient step.
>
> **Takeaway:** Evaluating the update gradient at the normalized ascent point $\theta_t + \rho g_t / \lVert g_t \rVert_2$ turns an intractable min-max landscape objective into a clean two-gradient wrapper compatible with any base optimizer.

<!-- margin: Merit · Theory | Bridges a PAC-Bayes generalization bound directly to an actionable neighborhood worst-case objective, explicitly separating empirical value, sharpness, and parameter norm. -->
<!-- margin: Merit · Simplicity & Figure | Drops second-order Jacobian/Hessian terms cleanly after a single Hölder dual-norm ascent step, illustrated by an unmistakable geometric update diagram. -->

## Introduction

Given a training set $\mathcal{S} = \{(x_i, y_i)\}_{i=1}^n$, model parameters $\theta$, and per-example loss $\ell(x, y; \theta)$, empirical training loss is defined as

$$
L_{\mathcal{S}}(\theta) = \frac{1}{n}\sum_{i=1}^{n}\ell(x_i, y_i; \theta).
$$

Assuming $\mathcal{S}$ is drawn i.i.d. from an underlying distribution $\mathcal{D}$, the population (generalization) loss is

$$
L_{\mathcal{D}}(\theta) = \mathbb{E}_{(x,y)\sim\mathcal{D}}[\ell(x, y; \theta)],
$$

with generalization gap $L_{\mathcal{D}}(\theta) - L_{\mathcal{S}}(\theta)$. Standard gradient descent updates parameters using only the pointwise gradient at $\theta$:

$$
\theta \leftarrow \theta - \eta \nabla_{\theta} L_{\mathcal{S}}(\theta).
$$

Yet in over-parameterized networks, minimizing $L_{\mathcal{S}}(\theta)$ alone says little about the surrounding loss geometry. Panels (a) and (c) below depict wide, flat basins, whereas (b) and (d) show sharp, rugged valleys. Sharpness-Aware Minimization (SAM) explicitly incorporates local neighborhood loss variation into the training objective to seek parameters lying in uniformly low-loss neighborhoods.

<!-- grid: Figure 1: Flat vs. sharp loss landscapes in 1D and 2D parameter spaces. -->
![(a) Flat loss landscape (1D)](./figures/optimization/flat_loss_1d.png)
![(b) Sharp loss landscape (1D)](./figures/optimization/sharp_loss_1d.png)
![(c) Flat loss landscape (2D)](./figures/optimization/flat_loss_2d.png)
![(d) Sharp loss landscape (2D)](./figures/optimization/sharp_loss_2d.png)
<!-- /grid -->

## Sharpness-Aware Minimization Objective

> **Intuition:** If small parameter perturbations keep training loss low, the solution is robust in parameter space. While parameter-perturbation robustness does not automatically guarantee robustness to arbitrary distributional shifts, it motivates seeking flat low-loss regions.

SAM is motivated by a PAC-Bayes generalization bound: under the paper's assumptions and high-probability guarantees over the draw of $\mathcal{S}$,

$$
L_{\mathcal{D}}(\theta) \leqslant \max_{\lVert\epsilon\rVert_2 \leqslant \rho} L_{\mathcal{S}}(\theta + \epsilon) + h\!\left(\frac{\lVert\theta\rVert_2^2}{\rho^2}\right),
$$

where $\rho > 0$ is the neighborhood radius and $h$ is a strictly increasing complexity penalty in $\lVert\theta\rVert_2^2 / \rho^2$. Rewriting the worst-case neighborhood loss isolates **sharpness** as the maximum local loss increase within radius $\rho$:

$$
\max_{\lVert\epsilon\rVert_2 \leqslant \rho} L_{\mathcal{S}}(\theta + \epsilon) = L_{\mathcal{S}}(\theta) + \underbrace{\max_{\lVert\epsilon\rVert_2 \leqslant \rho}\left[L_{\mathcal{S}}(\theta + \epsilon) - L_{\mathcal{S}}(\theta)\right]}_{\text{sharpness}}.
$$

## SAM Algorithm Derivation

### Min-Max Surrogate Objective

Replacing $h(\cdot)$ with standard $L_2$ weight decay yields the practical SAM problem under a general $\ell_p$ ball ($p \geqslant 1$):

$$
\min_{\theta}\; L_{\mathcal{S}}^{\mathrm{SAM}}(\theta) + \lambda\lVert\theta\rVert_2^2, \qquad L_{\mathcal{S}}^{\mathrm{SAM}}(\theta) = \max_{\lVert\epsilon\rVert_p \leqslant \rho} L_{\mathcal{S}}(\theta + \epsilon).
$$

> **Relation to curvature:** Near a stationary point ($\nabla_\theta L_{\mathcal{S}}(\theta) \approx 0$) for smooth losses and small $\rho$, a second-order Taylor expansion links neighborhood sharpness to the dominant eigenvalue of the Hessian. At finite $\rho$, higher-order terms also contribute, so low sharpness and low local curvature are not unconditionally identical.

### First-Order Inner Maximization

For small $\rho$, SAM linearizes $L_{\mathcal{S}}(\theta + \epsilon) \approx L_{\mathcal{S}}(\theta) + \epsilon^T g$ where $g = \nabla_{\theta} L_{\mathcal{S}}(\theta)$:

$$
\hat\epsilon(\theta) \in \operatorname*{arg\,max}_{\lVert\epsilon\rVert_p \leqslant \rho} g^T \epsilon.
$$

Let $1/p + 1/q = 1$ define the dual norm $\lVert\cdot\rVert_q$. By [Hölder's inequality](https://en.wikipedia.org/wiki/H%C3%B6lder%27s_inequality), $g^T \epsilon \leqslant \lVert g \rVert_q \lVert \epsilon \rVert_p \leqslant \rho \lVert g \rVert_q$. Equality holds for $1 < p < \infty$ ($g \neq 0$) when

$$
\hat\epsilon_i = \rho \frac{\operatorname{sign}(g_i)|g_i|^{q-1}}{\lVert g \rVert_q^{q-1}}.
$$

- **$p = 2, q = 2$ (standard choice):** $\hat\epsilon(\theta) = \rho g / \lVert g \rVert_2$, stepping a fixed Euclidean distance $\rho$ along the current gradient.
- **$p = \infty, q = 1$:** $\hat\epsilon_i = \rho \operatorname{sign}(g_i)$, analogous to an FGSM-style coordinate step in parameter space.

### Hessian-Free Outer Gradient

Differentiating $L_{\mathcal{S}}(\theta + \hat\epsilon(\theta))$ via the chain rule introduces the Jacobian $J_{\hat\epsilon}(\theta)$ (which involves Hessian-vector products):

$$
\nabla_{\theta} L_{\mathcal{S}}(\theta + \hat\epsilon(\theta)) = \tilde g + J_{\hat\epsilon}(\theta)^T \tilde g, \qquad \tilde g = \left.\nabla_u L_{\mathcal{S}}(u)\right|_{u = \theta + \hat\epsilon(\theta)}.
$$

SAM drops the second-order term $J_{\hat\epsilon}(\theta)^T \tilde g$, treating $\hat\epsilon(\theta)$ as constant during the backward pass:

$$
\nabla_{\theta} L_{\mathcal{S}}^{\mathrm{SAM}}(\theta) \approx \left.\nabla_u L_{\mathcal{S}}(u)\right|_{u = \theta + \hat\epsilon(\theta)}, \qquad \theta_{t+1} = \theta_t - \eta\left(\tilde g_t + 2\lambda\theta_t\right).
$$

## GD vs. SAM & Full Generalization Bound

For $p = 2$ without weight decay, each iteration requires **two forward-backward passes**:

1. **GD:** Compute $g_t = \nabla_\theta L_{\mathcal{S}}(\theta_t)$ at $\theta_t$ and update $\theta_{t+1} = \theta_t - \eta g_t$.
2. **SAM:** Compute $g_t$ at $\theta_t$, climb to the perturbed point $\tilde\theta_t = \theta_t + \rho g_t / \lVert g_t \rVert_2$, evaluate $\tilde g_t = \nabla_\theta L_{\mathcal{S}}(\tilde\theta_t)$, and apply $\tilde g_t$ **starting from the original anchor $\theta_t$**: $\theta_{t+1}^{\mathrm{SAM}} = \theta_t - \eta \tilde g_t$.

![Figure 2: Geometric comparison of GD vs. SAM — SAM evaluates the descent direction at the normalized ascent point and applies it back at the base parameter.](./figures/optimization/SAM.png)

### Full PAC-Bayes Bound

With $n = |\mathcal{S}| > 1$, parameter count $k$, confidence $\delta$, and under the condition $L_{\mathcal{D}}(\theta) \leqslant \mathbb{E}_{\epsilon \sim \mathcal{N}(0, \sigma^2 I)}[L_{\mathcal{D}}(\theta + \epsilon)]$, Appendix A proves:

$$
L_{\mathcal{D}}(\theta) \leqslant \max_{\lVert\epsilon\rVert_2 \leqslant \rho} L_{\mathcal{S}}(\theta + \epsilon) + \sqrt{\frac{k\log\!\left(1 + \frac{\lVert\theta\rVert_2^2}{\rho^2}\left(1 + \sqrt{\frac{\log n}{k}}\right)^2\right) + 4\log\frac{n}{\delta} + \widetilde{O}(1)}{n - 1}}.
$$

Related reading: [Entropy-SGD: Biasing Gradient Descent into Wide Valleys](#/paper/entropy-sgd-wide-valleys).

<!-- === ZH === -->
title: "Sharpness-Aware Minimization (SAM)：同时优化损失与尖锐度"
pub_date: "2020.10"
institution: "Google Research"

> **Summary:** 从 PAC-Bayes 泛化上界出发，将参数邻域内的最坏训练损失纳入极小极大优化目标，通过 **Hölder 对偶范数一阶近似扰动** 与 **忽略二阶项的外层梯度近似**，用两次前反向传播同时压低训练损失与局部尖锐度。
>
> **Takeaway:** 先沿归一化梯度爬升固定半径 $\rho$ 到探测点 $\tilde\theta_t = \theta_t + \rho g_t / \lVert g_t \rVert_2$，再提取该点梯度回到原参数 $\theta_t$ 更新，以极简的两步机制实现了对平坦低损失盆地的显式偏好。

<!-- margin: 优点标注 · Theory | 从 PAC-Bayes 上界自然拆解出经验损失、邻域尖锐度（Sharpness）与参数范数复杂度三项，理论动机与算法目标衔接严密。 -->
<!-- margin: 优点标注 · Simplicity & Figure | 用一阶泰勒展开 + 舍弃雅可比二阶项将复杂的极小极大问题化简为两次常规梯度计算，配套几何更新示意图直观传神。 -->

## Introduction

给定训练集 $\mathcal{S}=\lbrace(x_i,y_i)\rbrace_{i=1}^n$、参数 $\theta$ 和单样本损失 $\ell(x,y;\theta)$，训练损失通常定义为

$$
L_{\mathcal{S}}(\theta)
=\frac{1}{n}\sum_{i=1}^{n}\ell(x_i,y_i;\theta).
$$

假设训练集由数据分布 $\mathcal{D}$ 独立同分布采样得到，模型在该分布上的总体损失（population loss）为

$$
L_{\mathcal{D}}(\theta)
=\mathbb{E}_{(x,y)\sim\mathcal{D}}[\ell(x,y;\theta)].
$$

实际的数据分布往往无法直接获得，因此我们用训练损失估计总体损失。这里将 $L_{\mathcal{D}}$ 称为总体损失或泛化损失；泛化间隙（generalization gap）则是 $L_{\mathcal{D}}-L_{\mathcal{S}}$。常规梯度方法直接利用当前点的梯度减小训练损失，例如学习率为 $\eta$ 的梯度下降更新为

$$
\theta\leftarrow\theta-\eta\nabla_{\theta}L_{\mathcal{S}}(\theta).
$$

我们常把优化比作在山谷中寻找最低点，但最低点周围的地形也值得关注。下图 1 的 (a)、(c) 是较平坦的低损失区域，(b)、(d) 则较尖锐。局部地形会影响优化与参数扰动下的损失变化；不过，能否逃离局部极小值还与势垒高度、学习率和噪声等因素有关，不能只由尖锐程度判断。

<!-- grid: 图 1：一元和二元函数中的平坦与尖锐损失地形。 -->
![(a) Flat loss landscape (1d)](./figures/optimization/flat_loss_1d.png)
![(b) Rugged landscape (1d)](./figures/optimization/sharp_loss_1d.png)
![(c) Flat loss landscape (2d)](./figures/optimization/flat_loss_2d.png)
![(d) Rugged landscape (2d)](./figures/optimization/sharp_loss_2d.png)
<!-- /grid -->

基础梯度下降没有显式地约束最终解周围的地形。Sharpness-Aware Minimization（SAM）将参数邻域内的损失变化纳入优化目标，试图寻找训练损失低、同时周围损失也较低的解。

## Sharpness-Aware Minimization

SAM 之前已有不少理论和实验工作探究损失地形的平坦性与泛化的联系。SAM 的目标是同时减小训练损失与局部尖锐度。

> **直觉：** 如果参数受到小扰动后损失仍然很低，模型就对这类参数扰动较稳健。这为平坦区域可能有利于泛化提供了动机，但参数扰动稳健性并不直接保证模型对任意数据分布变化都稳健。

SAM 的动机之一来自 PAC-Bayes 泛化分析。在原文的假设和概率保证下，其上界可概括为

$$
L_{\mathcal{D}}(\theta)
\leqslant
\max_{\lVert\epsilon\rVert_2\leqslant\rho}
L_{\mathcal{S}}(\theta+\epsilon)
+h\!\left(\frac{\lVert\theta\rVert_2^2}{\rho^2}\right).
$$

其中 $\rho>0$ 为邻域半径，$h$ 表示随参数范数项增大的复杂度代价；样本量、参数维度和置信度等量在这里被省略。邻域内的最大训练损失可以拆成当前损失与尖锐度：

$$
\max_{\lVert\epsilon\rVert_2\leqslant\rho}L_{\mathcal{S}}(\theta+\epsilon)
=L_{\mathcal{S}}(\theta)
+\underbrace{\max_{\lVert\epsilon\rVert_2\leqslant\rho}
\left[L_{\mathcal{S}}(\theta+\epsilon)-L_{\mathcal{S}}(\theta)\right]}_{\text{sharpness}}.
$$

因此，SAM 在这里将 sharpness 定义为半径 $\rho$ 邻域内损失相对当前点的最大增量。上界同时涉及当前训练损失、邻域尖锐度，以及与参数范数相关的复杂度代价。

## SAM Algorithm

### 优化目标

实际训练中，SAM 用常见的 $L_2$ 正则项来代替复杂的范数代价，得到

$$
\min_{\theta}\;L_{\mathcal{S}}^{\mathrm{SAM}}(\theta)+\lambda\lVert\theta\rVert_2^2,
\qquad
L_{\mathcal{S}}^{\mathrm{SAM}}(\theta)
=\max_{\lVert\epsilon\rVert_p\leqslant\rho}L_{\mathcal{S}}(\theta+\epsilon).
$$

这是受到上界启发的目标选择，并不意味着正则项与原上界中的 $h$ 完全相等。算法形式可以使用一般的 $p$ 范数；前面的理论上界及下面的尖锐度分解使用 $p=2$：

$$
\min_{\theta}\left[
L_{\mathcal{S}}(\theta)+\lambda\lVert\theta\rVert_2^2
+\max_{\lVert\epsilon\rVert_2\leqslant\rho}
\left[L_{\mathcal{S}}(\theta+\epsilon)-L_{\mathcal{S}}(\theta)\right]
\right].
$$

> **与曲率的关系：** 在梯度接近零、损失足够光滑且半径较小时，二阶近似将尖锐度与 Hessian 最大特征值联系起来。有限半径下的邻域最坏损失还受高阶项影响，因此低尖锐度与低曲率并非无条件等价。

### 近似求解内层最大化

SAM 是一个外层最小化、内层最大化的问题。当 $\rho$ 足够小、局部一阶近似合理时，

$$
L_{\mathcal{S}}(\theta+\epsilon)
\approx L_{\mathcal{S}}(\theta)+\epsilon^T\nabla_{\theta}L_{\mathcal{S}}(\theta).
$$

记当前梯度为 $g=\nabla_{\theta}L_{\mathcal{S}}(\theta)$，近似扰动满足

$$
\begin{aligned}
\epsilon^*(\theta)
&\in\operatorname*{arg\,max}_{\lVert\epsilon\rVert_p\leqslant\rho}
L_{\mathcal{S}}(\theta+\epsilon),\\
\hat\epsilon(\theta)
&\in\operatorname*{arg\,max}_{\lVert\epsilon\rVert_p\leqslant\rho}g^T\epsilon.
\end{aligned}
$$

对偶范数指数满足 $1/p+1/q=1$。根据 [Hölder 不等式](https://en.wikipedia.org/wiki/H%C3%B6lder%27s_inequality)，

$$
g^T\epsilon
\leqslant\sum_i|g_i\epsilon_i|
\leqslant\lVert g\rVert_q\lVert\epsilon\rVert_p
\leqslant\rho\lVert g\rVert_q.
$$

当扰动与梯度按对偶范数的方式对齐且使用完整半径时可达到上界。对于 $1<p<\infty$ 且 $g\neq0$，一个最优解为

$$
\hat\epsilon_i
=\rho\frac{\operatorname{sign}(g_i)|g_i|^{q-1}}
{\left(\sum_j|g_j|^q\right)^{1/p}}
=\rho\frac{\operatorname{sign}(g_i)|g_i|^{q-1}}
{\lVert g\rVert_q^{q-1}}.
$$

- **$p=2$、$q=2$**：$\hat\epsilon=\rho g/\lVert g\rVert_2$，沿梯度方向移动固定的 $L_2$ 距离 $\rho$。
- **$p=\infty$、$q=1$**：可取 $\hat\epsilon_i=\rho\operatorname{sign}(g_i)$，每个非零梯度坐标都走到对应边界。

当 $g=0$ 时，线性化问题不能提供优先方向，可以取 $\hat\epsilon=0$；实现中也通常给归一化分母加上很小的常数以避免除零。

### 近似计算外层梯度

得到扰动后，邻域最坏损失近似为 $L_{\mathcal{S}}^{\mathrm{SAM}}(\theta) \approx L_{\mathcal{S}}(\theta+\hat\epsilon(\theta))$。令 $J_{\hat\epsilon}(\theta)$ 为扰动映射的雅可比矩阵，链式法则给出

$$
\nabla_{\theta}L_{\mathcal{S}}(\theta+\hat\epsilon(\theta))
=\left(I+J_{\hat\epsilon}(\theta)\right)^T
\left.\nabla_u L_{\mathcal{S}}(u)\right|_{u=\theta+\hat\epsilon(\theta)}
=\tilde g+J_{\hat\epsilon}(\theta)^T\tilde g.
$$

其中 $\tilde g$ 是在扰动点计算的损失梯度。由于 $\hat\epsilon$ 本身包含当前梯度，对其求导会涉及 Hessian，增加计算开销。SAM 忽略这一二阶部分，将扰动视为常量：

$$
\nabla_{\theta}L_{\mathcal{S}}^{\mathrm{SAM}}(\theta)
\approx
\left.\nabla_u L_{\mathcal{S}}(u)\right|_{u=\theta+\hat\epsilon(\theta)},
\qquad
\theta_{t+1}=\theta_t-\eta\left(\tilde g_t+2\lambda\theta_t\right).
$$

因此，一个最基本的 SAM 步骤需要两次梯度计算：先在当前参数计算梯度以构造扰动，再在扰动参数计算用于更新的梯度。实践中也可以把 SAM 与 SGD、动量、AdamW 等基础优化器组合。

## Additional Notes

### GD 与 SAM 的更新比较

以 $p=2$ 为例，忽略正则项时，普通 GD 和 SAM 的区别在于提取更新方向的位置：

1. **GD**：在当前点 $\theta_t$ 计算 $g_t$，直接更新为 $\theta_{t+1}=\theta_t-\eta g_t$。
2. **SAM**：先计算 $g_t$，再构造 $\tilde\theta_t=\theta_t+\rho g_t/\lVert g_t\rVert_2$；随后在 $\tilde\theta_t$ 计算 $\tilde g_t$，最后从原始点 $\theta_t$ 出发，更新为 $\theta_{t+1}^{\mathrm{SAM}}=\theta_t-\eta\tilde g_t$。

![图 2：Sharpness-aware minimization 的参数更新示意图（在归一化梯度扰动点提取更新方向，回到原点更新）。](./figures/optimization/SAM.png)

### 泛化上界的完整形式

原文附录 A 给出的上界完整形式为

$$
L_{\mathcal{D}}(\theta)
\leqslant\max_{\lVert\epsilon\rVert_2\leqslant\rho}L_{\mathcal{S}}(\theta+\epsilon)
+\sqrt{\frac{
k\log\!\left(1+\frac{\lVert\theta\rVert_2^2}{\rho^2}
\left(1+\sqrt{\frac{\log n}{k}}\right)^2\right)
+4\log\frac{n}{\delta}+\widetilde{O}(1)
}{n-1}}.
$$

其中 $n=\lvert\mathcal{S}\rvert>1$，$k$ 是参数维度，$\delta$ 是置信度参数。这个结论带有训练集采样的概率保证，并依赖总体损失在相应高斯扰动下平均不下降的条件：

$$
L_{\mathcal{D}}(\theta)
\leqslant\mathbb{E}_{\epsilon\sim\mathcal{N}(0,\sigma^2I)}
\left[L_{\mathcal{D}}(\theta+\epsilon)\right].
$$

高斯噪声尺度 $\sigma$ 与邻域半径 $\rho$ 的对应关系应按原文证明选择，不能把高斯方差和确定性邻域半径直接视为同一个量。相关精读：[Entropy-SGD：让梯度下降偏向宽阔的损失谷](#/paper/entropy-sgd-wide-valleys)。

```bibtex
@inproceedings{foret2021sharpnessaware,
  title={Sharpness-Aware Minimization for Efficiently Improving Generalization},
  author={Foret, Pierre and Kleiner, Ariel and Mobahi, Hossein and Neyshabur, Behnam},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2021},
  url={https://openreview.net/forum?id=6Tm1mposlrM}
}
```

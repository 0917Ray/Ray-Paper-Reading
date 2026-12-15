---
slug: entropy-sgd-wide-valleys
method: Entropy-SGD
teaser_en: "Statistical-physics local entropy smoothing via inner-loop SGLD to bias SGD into wide valleys"
teaser_zh: "引入统计物理局部熵（Local Entropy）高斯卷积平滑，以内循环 SGLD 热平均引导参数落入宽坦低谷"
venue: ICLR 2017
venue_tag: ICLR
year: 2017
pub_sort: 2016-11
read_date: 2026-11-05
authors: Pratik Chaudhari, Anna Choromanska, Stefano Soatto, Yann LeCun, Carlo Baldassi, Christian Borgs, Jennifer Chayes, Levent Sagun, Riccardo Zecchina
paper_url: https://arxiv.org/abs/1611.01838
figure: ""
topics: [Optimization, Landscape, Theory]
merits: [novelty, theory]
---

<!-- === EN === -->
title: "Entropy-SGD: Biasing Gradient Descent into Wide Valleys"
pub_date: "Nov 2016"
institution: "UCLA · NYU · Politecnico di Torino · Microsoft Research"

> **Summary:** Draws on statistical physics to replace the pointwise empirical loss with **local entropy**, an integral objective that rewards wide, dense clusters of low-loss parameters without computing expensive Hessian spectra, optimized via inner-loop SGLD sampling.
>
> **Takeaway:** Instead of penalizing curvature via second derivatives, smoothing the Gibbs distribution with a Gaussian kernel turns "wide valley preference" into a tractable two-loop stochastic optimization algorithm.

<!-- margin: Merit · Novelty | Connects wide valleys in deep network loss landscapes with local free-energy / local-entropy landscapes from statistical mechanics and constraint satisfaction. -->
<!-- margin: Merit · Theory | Avoids explicit Hessian eigenvalue computation by turning neighborhood volume into a Gibbs-Gaussian convolution whose gradient reduces to local thermal averaging. -->

## Wide Valleys and Hessian Geometry

When training neural networks, optimization analysis typically tracks step direction, learning rate, and empirical loss decay, while paying less explicit attention to **what kind of geometric basin the final iterate $\theta_T$ lands in**—a wide, flat valley or a narrow, sharp ravine.

<!-- grid: Figure 1: Flat regions vs. sharp regions in 1D and 2D loss landscapes. -->
![(a) Flat 1D loss landscape](./figures/optimization/flat_loss_1d.png)
![(b) Sharp 1D loss landscape](./figures/optimization/sharp_loss_1d.png)
![(c) Flat 2D loss landscape](./figures/optimization/flat_loss_2d.png)
![(d) Sharp 2D loss landscape](./figures/optimization/sharp_loss_2d.png)
<!-- /grid -->

Empirical studies of Hessian spectra in trained deep networks reveal striking degeneracy. Examining a CNN trained with Adam on MNIST, Chaudhari et al. observed:

1. Roughly **94% of Hessian eigenvalues** have magnitude smaller than $10^{-4}$, indicating near-zero curvature along the vast majority of directions.
2. Positive eigenvalues form a heavy right tail (up to $\approx 40$), whereas negative eigenvalues remain small in magnitude (down to $\approx -0.46$).

Well-generalizing solutions thus inhabit wide, flat valleys rather than isolated sharp spikes. Directly optimizing Hessian eigenvalues is prohibitively expensive in high dimensions, motivating an alternative objective from statistical physics: **local entropy**.

## Local Entropy Objective

Given training set $\mathcal{S} = \{(x_i, y_i)\}_{i=1}^n$ and empirical loss

$$
L_{\mathcal{S}}(\theta) = \frac{1}{n}\sum_{i=1}^{n}\ell(x_i, y_i; \theta),
$$

Entropy-SGD defines the local entropy around parameter $\theta$ with scope parameter $\gamma > 0$:

$$
F_{\mathcal{S}}(\theta, \gamma) = \log \int_{\theta'} \exp\!\left(-L_{\mathcal{S}}(\theta') - \frac{\gamma}{2}\lVert\theta - \theta'\rVert_2^2\right)\, d\theta'.
$$

The integrand assigns high weight when candidate parameters $\theta'$ simultaneously achieve **low training loss** and remain **close to $\theta$** (controlled by $\gamma$: smaller $\gamma$ explores wider neighborhoods, larger $\gamma$ concentrates tightly around $\theta$). An isolated sharp needle contributes negligibly to the integral, whereas a broad low-loss basin accumulates large local entropy. Entropy-SGD therefore solves:

$$
\min_{\theta}\; -F_{\mathcal{S}}(\theta, \gamma) = -\log \int_{\theta'} \exp\!\left(-L_{\mathcal{S}}(\theta') - \frac{\gamma}{2}\lVert\theta - \theta'\rVert_2^2\right)\, d\theta'.
$$

## Two-Loop SGLD Optimization & Comparison with SAM

Because $-F_{\mathcal{S}}(\theta, \gamma)$ integrates over the entire parameter space, Entropy-SGD employs a nested two-loop procedure:

- **Inner loop (SGLD):** Runs Stochastic Gradient Langevin Dynamics around the current anchor $\theta$ to estimate the local thermal mean $\mu = \mathbb{E}_{\theta'}[\theta']$, yielding the gradient $-\nabla_\theta F_{\mathcal{S}}(\theta, \gamma) = \gamma(\theta - \mu)$.
- **Outer loop:** Updates $\theta$ along $\theta - \mu$, pulling the iterate toward the center of mass of nearby low-loss configurations.

**Comparison with [SAM](#/paper/sharpness-aware-minimization-sam):** Both methods leverage parameter-neighborhood geometry to improve generalization, but aggregate neighborhood information differently—Entropy-SGD integrates exponentially weighted loss volume via Langevin sampling, whereas SAM targets the worst-case adversarial perturbation within an $\ell_p$ ball using a single extra gradient evaluation.

<!-- === ZH === -->
title: "Entropy-SGD：让梯度下降偏向宽阔的损失谷"
pub_date: "2016.11"
institution: "UCLA · NYU · Politecnico di Torino · Microsoft Research"

> **Summary:** 借鉴统计物理中的**局部熵（Local Entropy）**概念，避免高昂的 Hessian 特征值计算，将参数邻域内低损失解的指数加权体积写为优化目标，并通过内层随机梯度朗之万动力学（SGLD）采样引导参数收敛向宽阔平坦盆地。
>
> **Takeaway:** 用高斯核平滑的局部自由能积分刻画“宽谷体积”，与后来优化邻域最坏扰动的 SAM 构成了平坦极小值优化的两条经典技术路线（积分平均 vs. 极小极大）。

<!-- margin: 优点标注 · Novelty | 将统计力学与约束满足问题中的局部熵（Local Entropy）引入深度网络优化，首次把“偏好宽谷”显式写成可微自由能泛函。 -->
<!-- margin: 优点标注 · Theory | 绕开高维神经网络不可计算的完整 Hessian 谱，用内层 SGLD 采样估计局部热力学均值，把积分梯度优雅化简为锚点与采样均值之差。 -->

## 泛化较好的解可能位于宽阔区域

训练神经网络（neural network, NN）时，我们通常关注优化过程中的每一步：更新方向是什么、步长多大，以及训练损失是否下降。较少被直接讨论的问题是：优化结束后，参数 $\theta_T$ 位于什么样的损失地形中？把损失地形（loss landscape）想象成山谷，最后落脚的位置是宽阔平坦的盆地，还是陡峭狭窄的深谷？

<!-- grid: 图 1：一维与二维损失地形中的平坦区域和尖锐区域。 -->
![(a) 一维平坦损失景观](./figures/optimization/flat_loss_1d.png)
![(b) 一维尖锐损失景观](./figures/optimization/sharp_loss_1d.png)
![(c) 二维平坦损失景观](./figures/optimization/flat_loss_2d.png)
![(d) 二维尖锐损失景观](./figures/optimization/sharp_loss_2d.png)
<!-- /grid -->

一些研究通过实验观察到，泛化较好的模型参数往往位于损失地形中较宽的山谷（wide valley）内。例如，Entropy-SGD 检查了使用 Adam 在 MNIST 上训练的 CNN 的 Hessian 特征值分布：

1. **绝大多数方向曲率极小**：约 94% 的方向上的特征值绝对值小于 $10^{-4}$。
2. **谱分布高度偏斜**：正特征值呈长尾分布，最大值接近 40；负特征值的分布较短，最小值约为 $-0.46$。

这一结果说明，训练结束后同时具有较低训练损失和验证损失的参数，其周围往往存在大量曲率极小的平坦方向。即使常规优化器有时会由于随机噪声收敛到这类区域，那也属于隐式偏好；若希望解**显式地偏向宽阔区域**，就需要先把“宽阔”写成可计算的优化目标。由于直接计算完整 Hessian 及其谱代价过高，Entropy-SGD 转向统计物理中的**局部熵（local entropy）**，把一定范围内的低损失解整体贡献纳入目标中。

## 用局部熵描述宽阔区域

给定训练集 $\mathcal{S}=\lbrace(x_i,y_i)\rbrace_{i=1}^n$、模型参数 $\theta$ 和单样本损失 $\ell(x,y;\theta)$，经验训练损失为

$$
L_{\mathcal{S}}(\theta)
= \frac{1}{n}\sum_{i=1}^{n}\ell(x_i,y_i;\theta).
$$

Entropy-SGD 定义参数 $\theta$ 周围的局部熵为：

$$
F_{\mathcal{S}}(\theta,\gamma)
= \log \int_{\theta'}
\exp\!\left(
-L_{\mathcal{S}}(\theta')
-\frac{\gamma}{2}\lVert\theta-\theta'\rVert_2^2
\right)\,d\theta'.
$$

其中 $\theta'$ 是邻域内的候选参数，$\gamma > 0$ 是控制邻域范围的参数（scope）。被积函数同时对两种情况赋予较大权重：**候选参数的训练损失低**，以及**候选参数离 $\theta$ 较近**。$\gamma$ 越小，距离惩罚越弱，较远的候选解也能对局部熵产生明显贡献；$\gamma$ 越大，局部熵越集中在 $\theta$ 周围。

因此，最大化 $F_{\mathcal{S}}(\theta,\gamma)$ 会奖励邻域内聚集了大量低损失参数的解：若只有某个孤立窄点损失很低，积分体积十分有限；若低损失延伸到一片宽阔盆地，则会累积出更大的局部熵。相应地，Entropy-SGD 最小化局部熵的相反数：

$$
\min_{\theta}\; -F_{\mathcal{S}}(\theta,\gamma)
= -\log \int_{\theta'}
\exp\!\left(
-L_{\mathcal{S}}(\theta')
-\frac{\gamma}{2}\lVert\theta-\theta'\rVert_2^2
\right)\,d\theta'.
$$

## 两层优化过程与 SAM 对比

Entropy-SGD 包含内外两层循环：

- **内层循环（SGLD 采样）**：使用随机梯度朗之万动力学（Stochastic Gradient Langevin Dynamics, SGLD）在当前参数 $\theta$ 附近采样，估计局部吉布斯分布下的参数加权均值，从而近似局部熵关于 $\theta$ 的梯度。
- **外层循环（锚点更新）**：沿估计出的局部熵梯度方向更新外层参数 $\theta$，将其拉向宽阔低损失盆地的重心。

**与 [SAM](#/paper/sharpness-aware-minimization-sam) 的对比**：Entropy-SGD 与 Sharpness-Aware Minimization (SAM) 都试图利用参数邻域的几何信息改善泛化，但建模角度互补——Entropy-SGD **汇总邻域内低损失体积的指数加权积分**（需多步内层采样），而 SAM **寻找局部 $\ell_p$ 球内的最坏对抗扰动并最小化该点损失**（每步仅需额外一次梯度计算）。

```bibtex
@inproceedings{chaudhari2017entropysgd,
  title={Entropy-SGD: Biasing Gradient Descent into Wide Valleys},
  author={Chaudhari, Pratik and Choromanska, Anna and Soatto, Stefano and LeCun, Yann and Baldassi, Carlo and Borgs, Christian and Chayes, Jennifer and Sagun, Levent and Zecchina, Riccardo},
  booktitle={International Conference on Learning Representations (ICLR)},
  year={2017},
  url={https://openreview.net/forum?id=SJgIPJBFvH}
}
```

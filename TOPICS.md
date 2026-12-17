# Topics & Craft Merits in Ray Paper Reading

Generated automatically from `papers/**/*.md` and [`papers/taxonomy.json`](papers/taxonomy.json). Filter across multiple axes interactively on the [Ray Paper Reading Website](https://0917ray.github.io/Ray-Paper-Reading/), or track daily arXiv preprints on [Daily Papers](https://0917ray.github.io/Daily-Paper/).

<a id="tta"></a>

## TTA

Source-free test-time adaptation under distribution shifts via online entropy, sharpness, or energy objectives.

- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — Energy-based reinterpretation of classifier logits & SGLD marginal test energy alignment ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation))
- [**SAR**](README.md#sar-stable-tta-dynamic-wild) (*Towards Stable Test-Time Adaptation in Dynamic Wild World*, ICLR 2023, Oral) — Batch-agnostic GN/LN + reliable sample filtering & SAM flat-minima adaptation in wild streams ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sar-stable-tta-dynamic-wild))
- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — Single-image test-time soft prompt tuning for CLIP via confidence-filtered marginal entropy ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm))

<a id="ttt"></a>

## TTT

Instance-wise or batch inference-time parameter updates adapting representations dynamically at test time.

- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — Energy-based reinterpretation of classifier logits & SGLD marginal test energy alignment ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation))
- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — Single-image test-time soft prompt tuning for CLIP via confidence-filtered marginal entropy ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm))

<a id="optimization"></a>

## Optimization

Min-max neighborhood perturbations, SGLD local-entropy smoothing, and generalization-aware optimizers.

- [**SAM**](README.md#sharpness-aware-minimization-sam) (*Sharpness-Aware Minimization for Efficiently Improving Generalization*, ICLR 2021) — PAC-Bayes min-max neighborhood sharpness minimization via two-step dual-norm ascent ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam))
- [**Entropy-SGD**](README.md#entropy-sgd-wide-valleys) (*Entropy-SGD: Biasing Gradient Descent into Wide Valleys*, ICLR 2017) — Statistical-physics local entropy smoothing via inner-loop SGLD to bias SGD into wide valleys ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/entropy-sgd-wide-valleys))

<a id="landscape"></a>

## Landscape

Loss-surface geometry, flat vs. sharp basins, Hessian eigenvalue spectra, and wide-valley selection.

- [**SAM**](README.md#sharpness-aware-minimization-sam) (*Sharpness-Aware Minimization for Efficiently Improving Generalization*, ICLR 2021) — PAC-Bayes min-max neighborhood sharpness minimization via two-step dual-norm ascent ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam))
- [**Entropy-SGD**](README.md#entropy-sgd-wide-valleys) (*Entropy-SGD: Biasing Gradient Descent into Wide Valleys*, ICLR 2017) — Statistical-physics local entropy smoothing via inner-loop SGLD to bias SGD into wide valleys ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/entropy-sgd-wide-valleys))

<a id="theory"></a>

## Theory

PAC-Bayes generalization bounds, high-dimensional random matrix asymptotics, and statistical mechanics.

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — High-dimensional RMT proof: mean shift is irrelevant, second-order covariance matching is optimal ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection))
- [**SAM**](README.md#sharpness-aware-minimization-sam) (*Sharpness-Aware Minimization for Efficiently Improving Generalization*, ICLR 2021) — PAC-Bayes min-max neighborhood sharpness minimization via two-step dual-norm ascent ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam))
- [**Entropy-SGD**](README.md#entropy-sgd-wide-valleys) (*Entropy-SGD: Biasing Gradient Descent into Wide Valleys*, ICLR 2017) — Statistical-physics local entropy smoothing via inner-loop SGLD to bias SGD into wide valleys ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/entropy-sgd-wide-valleys))

<a id="synthetic-data"></a>

## Synthetic Data

Generative data selection, second-order feature covariance matching, and real-synthetic training dynamics.

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — High-dimensional RMT proof: mean shift is irrelevant, second-order covariance matching is optimal ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection))

<a id="vlm"></a>

## VLM

Pretrained vision-language models (such as CLIP) and zero-shot test-time prompt adaptation.

- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — Single-image test-time soft prompt tuning for CLIP via confidence-filtered marginal entropy ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm))

<a id="ebm"></a>

## EBM

Energy-based reinterpretation of discriminative logits, Helmholtz free energy, and Langevin contrastive divergence.

- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — Energy-based reinterpretation of classifier logits & SGLD marginal test energy alignment ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation))

<a id="cv"></a>

## CV

Visual representation learning, corruption robustness benchmarks, and out-of-distribution image recognition.

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — High-dimensional RMT proof: mean shift is irrelevant, second-order covariance matching is optimal ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection))
- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — Energy-based reinterpretation of classifier logits & SGLD marginal test energy alignment ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation))
- [**SAR**](README.md#sar-stable-tta-dynamic-wild) (*Towards Stable Test-Time Adaptation in Dynamic Wild World*, ICLR 2023, Oral) — Batch-agnostic GN/LN + reliable sample filtering & SAM flat-minima adaptation in wild streams ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sar-stable-tta-dynamic-wild))
- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — Single-image test-time soft prompt tuning for CLIP via confidence-filtered marginal entropy ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm))

<a id="llm"></a>

## LLM

Large language model data curation principles and high-dimensional scaling behavior.

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — High-dimensional RMT proof: mean shift is irrelevant, second-order covariance matching is optimal ([Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection))

---

## Exemplary Craft Merits

<a id="merit-novelty"></a>

### ✦ Novelty

Reframing an established problem through an unexpected theoretical lens (e.g., EBM, statistical physics, RMT).

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection)
- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation)
- [**SAR**](README.md#sar-stable-tta-dynamic-wild) (*Towards Stable Test-Time Adaptation in Dynamic Wild World*, ICLR 2023, Oral) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sar-stable-tta-dynamic-wild)
- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm)
- [**Entropy-SGD**](README.md#entropy-sgd-wide-valleys) (*Entropy-SGD: Biasing Gradient Descent into Wide Valleys*, ICLR 2017) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/entropy-sgd-wide-valleys)

<a id="merit-theory"></a>

### ✦ Theory

Clean mathematical derivations that translate directly into practical, actionable algorithmic rules.

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection)
- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation)
- [**SAM**](README.md#sharpness-aware-minimization-sam) (*Sharpness-Aware Minimization for Efficiently Improving Generalization*, ICLR 2021) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam)
- [**Entropy-SGD**](README.md#entropy-sgd-wide-valleys) (*Entropy-SGD: Biasing Gradient Descent into Wide Valleys*, ICLR 2017) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/entropy-sgd-wide-valleys)

<a id="merit-introduction"></a>

### ✦ Introduction

Problem-driven Section 1 framing that exposes hidden assumptions or sharpens a falsifiable question immediately.

- [**SynData-Cov**](README.md#high-dim-synthetic-data-selection) (*High-Dimensional Analysis of Synthetic Data Selection*, ICLR 2026, Oral) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection)
- [**SAR**](README.md#sar-stable-tta-dynamic-wild) (*Towards Stable Test-Time Adaptation in Dynamic Wild World*, ICLR 2023, Oral) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sar-stable-tta-dynamic-wild)

<a id="merit-simplicity"></a>

### ✦ Simplicity

Minimal plug-and-play wrappers with zero ad-hoc module stacking that become canonical community baselines.

- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm)
- [**SAM**](README.md#sharpness-aware-minimization-sam) (*Sharpness-Aware Minimization for Efficiently Improving Generalization*, ICLR 2021) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam)

<a id="merit-experiments"></a>

### ✦ Experiments

Diagnostic ablations and failure-mode experiments that justify every design decision empirically.

- [**SAR**](README.md#sar-stable-tta-dynamic-wild) (*Towards Stable Test-Time Adaptation in Dynamic Wild World*, ICLR 2023, Oral) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sar-stable-tta-dynamic-wild)
- [**TPT**](README.md#tpt-test-time-prompt-tuning-vlm) (*Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models*, NeurIPS 2022) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm)

<a id="merit-figure"></a>

### ✦ Figure

Geometric schematics and landscape visualizations that communicate the core mechanism in a single glance.

- [**TEA**](README.md#tea-test-time-energy-adaptation) (*TEA: Test-Time Energy Adaptation*, CVPR 2024) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation)
- [**SAM**](README.md#sharpness-aware-minimization-sam) (*Sharpness-Aware Minimization for Efficiently Improving Generalization*, ICLR 2021) — [Web Note](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam)

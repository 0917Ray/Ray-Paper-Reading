# Ray Paper Reading

Papers from my regular reading, each annotated with research topics and specific craft merits worth revisiting.

- **Online Reading Site**: [https://0917ray.github.io/Ray-Paper-Reading/](https://0917ray.github.io/Ray-Paper-Reading/)
- **Usage & Maintenance Guide**: [`guide/GUIDE.md`](./guide/GUIDE.md)
- **Notes Directory**: [`papers/`](./papers/) (Template: [`papers/_TEMPLATE.md`](./papers/_TEMPLATE.md))
- **Custom Figures**: [`figures/`](./figures/)

## Categorized Paper Archive

### `Optimization`

| Title | Venue | Institutions | Topics | Merits | Read |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [**Sharpness-Aware Minimization for Efficiently Improving Generalization**](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sharpness-aware-minimization-sam) ([.md](papers/Optimization/sharpness-aware-minimization-sam.md)) | ICLR 2021 | Google Research | `Optimization`, `Landscape`, `Theory` | `theory`, `simplicity`, `figure` | 2026-11-05 |
| [**Entropy-SGD: Biasing Gradient Descent into Wide Valleys**](https://0917ray.github.io/Ray-Paper-Reading/#/paper/entropy-sgd-wide-valleys) ([.md](papers/Optimization/entropy-sgd-wide-valleys.md)) | ICLR 2017 | UCLA · NYU · Politecnico di Torino · Microsoft Research | `Optimization`, `Landscape`, `Theory` | `novelty`, `theory` | 2026-11-05 |

### `Synthetic-Data`

| Title | Venue | Institutions | Topics | Merits | Read |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [**High-Dimensional Analysis of Synthetic Data Selection**](https://0917ray.github.io/Ray-Paper-Reading/#/paper/high-dim-synthetic-data-selection) ([.md](papers/Synthetic-Data/high-dim-synthetic-data-selection.md)) | ICLR 2026 Oral | Institute of Science and Technology Austria (ISTA) | `Synthetic Data`, `Theory`, `CV`, `LLM` | `novelty`, `theory`, `introduction` | 2026-12-06 |

### `TTA`

| Title | Venue | Institutions | Topics | Merits | Read |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [**TEA: Test-Time Energy Adaptation**](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tea-test-time-energy-adaptation) ([.md](papers/TTA/tea-test-time-energy-adaptation.md)) | CVPR 2024 | ICT, Chinese Academy of Sciences · Kuaishou · UCAS | `TTA`, `TTT`, `CV`, `EBM` | `novelty`, `figure`, `theory` | 2026-12-04 |
| [**Towards Stable Test-Time Adaptation in Dynamic Wild World**](https://0917ray.github.io/Ray-Paper-Reading/#/paper/sar-stable-tta-dynamic-wild) ([.md](papers/TTA/sar-stable-tta-dynamic-wild.md)) | ICLR 2023 Oral | South China University of Technology (SCUT) · Tencent AI Lab · NUS | `TTA`, `CV` | `introduction`, `experiments`, `novelty` | 2026-11-30 |
| [**Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models**](https://0917ray.github.io/Ray-Paper-Reading/#/paper/tpt-test-time-prompt-tuning-vlm) ([.md](papers/TTA/tpt-test-time-prompt-tuning-vlm.md)) | NeurIPS 2022 | University of Maryland · NVIDIA · Caltech · ASU | `TTA`, `TTT`, `VLM`, `CV` | `simplicity`, `novelty`, `experiments` | 2026-11-26 |

## How to Add a New Paper

1. Copy [`papers/_TEMPLATE.md`](./papers/_TEMPLATE.md) into a category folder such as `papers/TTA/your-paper.md` (any filename not starting with `_`).
2. Fill in the metadata header, write standard Markdown & LaTeX (`$...$` / `$$...$$`), and optionally place custom diagrams in [`figures/`](./figures/).
3. Push to `main` — GitHub Actions automatically runs `python3 scripts/build.py` and deploys the updated site (or run `python3 scripts/build.py` locally to preview).

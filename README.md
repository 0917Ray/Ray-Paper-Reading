# Ray Paper Reading

Curated machine learning paper reading archive indexed by **Research Topics** (`TTA`, `TTT`, `CV`, `VLM`, `LLM`, `Synthetic Data`, `Theory`) and **Exemplary Craft Merits** (`Novelty`, `Introduction`, `Figure`, `Theory`, `Experiments`, `Simplicity`).

- **Online Reading Site**: [https://0917ray.github.io/Ray-Paper-Reading/](https://0917ray.github.io/Ray-Paper-Reading/)
- **Design System**: Porcelain White (`#FCFDFD`) + Wuhan University Glaze Teal (`#02797C`) · `Sora` (EN) & `Noto Sans SC` (中文)

## Paper Archive

| Title | Venue | Institutions | Topics | Merits |
| :--- | :--- | :--- | :--- | :--- |
| **High-Dimensional Analysis of Synthetic Data Selection** | ICLR 2026 Oral | ISTA | `Synthetic Data`, `Theory`, `CV`, `LLM` | `Novelty`, `Theory`, `Introduction` |
| **TEA: Test-Time Energy Adaptation** | CVPR 2024 | ICT CAS, Kuaishou, UCAS | `TTA`, `TTT`, `CV`, `EBM` | `Novelty`, `Figure`, `Theory` |
| **Towards Stable Test-Time Adaptation in Dynamic Wild World (SAR)** | ICLR 2023 Oral | SCUT, Tencent AI Lab, NUS | `TTA`, `CV` | `Introduction`, `Experiments`, `Novelty` |
| **Test-Time Prompt Tuning for Zero-Shot Generalization in Vision-Language Models (TPT)** | NeurIPS 2022 | UMD, NVIDIA, Caltech, ASU | `TTA`, `TTT`, `VLM`, `CV` | `Simplicity`, `Novelty`, `Experiments` |

## Adding a New Paper

Append an entry to `window.PAPERS_DATA` in `papers-data.js` (and optionally register new tags in `window.TOPIC_TAXONOMY` or `window.MERIT_TAXONOMY`). Pushing to `main` triggers GitHub Actions to deploy automatically.

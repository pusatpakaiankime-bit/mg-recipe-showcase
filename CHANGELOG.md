# Changelog / 更新日志

All notable changes to **MG Recipe Showcase** will be documented in this file.

## [v1.0.0] - 2026-12-26

### Added / 新增
- **Core Deterministic MG Renderer (`scripts/render.py` + `scripts/engine/`)**:
  - 9:16 vertical `1080×1920@30fps` H.264 + AAC renderer powered by headless Chromium + FFmpeg.
  - Built-in `--audit` DOM overflow/out-of-bounds layout self-check and `--stills` keyframe verification.
  - System temp frame cache (`%TEMP%/mg-recipe-showcase-cache`) keeping the Skill directory spotless.
- **3 Distinct Motion Graphic Templates (`scripts/engine/templates/`)**:
  - `bento_gold` (**Default · 方向 A 暗金高级 Bento**): Supports both `"promptMode": "scroll"` (full verbatim prompt continuous smooth scroll with top/bottom fade masks & live scroll rail + crisp frame-0 thumbnail) and `"promptMode": "cards"` (segmented live highlight cards).
  - `editorial_paper` (**方向 B 暖纸时尚杂志工作台**): Warm paper editorial layout with Polaroid reference cards and full-width large-font terracotta highlighter teleprompter.
  - `studio_pipeline` (**方向 C 深海蓝图工作流面板**): Flat deep-navy tutorial pipeline showing `Product + Model (+ BG) -> AI` with live shot inspector and AI stability checklist.
- **Adaptive 1 / 2 / 3 Reference Inputs**: Automatically adapts to spreadsheet columns (`product`, `model`, optional `background`) with zero blank boxes when `background` is empty.
- **V1 Clean Video + V2 Audio Muxing**: Separates `assets.video` and `assets.audio` so clean raw AI outputs pair seamlessly with synced music without duplicated subtitles.
- **Trilingual UI Support (`lang`)**: Built-in Chinese (`zh`), English (`en`), and Bahasa Malaysia (`ms`) interface localization.
- **Bundled Offline Fonts & Licenses**: Complete offline CJK + Latin fonts (`NotoSansSC` 500–900, `NotoSerifSC`, `Inter`, `PlayfairDisplay`, `RobotoCondensed`, `CormorantGaramond`, `LXGWWenKai`) with `LICENSES.md` and `OFL.txt`.
- **Complete Bilingual Docs, Visuals, Demos & Installers**:
  - `README.md` (中文) + `README.en.md` (English), `SKILL.md`, `references/schema_and_templates.md`, `examples/`, `install.ps1`, `install.sh`, 3-direction high-res previews, looping bilingual GIF, and full 1080×1920 ZH + EN demo MP4s.

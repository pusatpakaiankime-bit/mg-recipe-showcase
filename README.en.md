<div align="center">

# MG Recipe Showcase · Motion Graphic AI Video Recipe & Tutorial Skill

[简体中文](./README.md) | **English**

[![Version](https://img.shields.io/badge/Version-v1.0.0-DFB15B?style=flat-square)](./CHANGELOG.md)
[![Resolution](https://img.shields.io/badge/Output-1080×1920@30fps-1C3554?style=flat-square)](#key-features)
[![Languages](https://img.shields.io/badge/UI%20Lang-ZH%20%7C%20EN%20%7C%20BM-2F5D62?style=flat-square)](#trilingual-localization)
[![License](https://img.shields.io/badge/License-MIT-555555?style=flat-square)](./LICENSE)

Turn any AI-generated video (outfit lookbooks, e-commerce product reels, viral replications) into a **9:16 vertical `Prompt + Reference Inputs → Generated Video` Motion Graphic showcase or tutorial video** (`1080×1920@30fps`).<br/>
Built with **silky full-prompt smooth scrolling**, **real-time cut-synced timeline badges**, **adaptive 1–3 reference grids**, and **clean V1 video + V2 music muxing** for TikTok, Instagram Reels, Shorts, Xiaohongshu, and Douyin.

<p>
  <img src="./docs/images/demo_bilingual_scroll.gif" alt="ZH & EN Dark-Gold Scrolling Prompt Live Preview" width="540" />
</p>

> 🎬 **Full 1080×1920@30fps Demo Videos (with Audio)**:
> [📥 English Demo `1329_A_bento_gold_EN.mp4` (11.47 MB)](./docs/videos/1329_A_bento_gold_EN.mp4) ｜
> [📥 Chinese Demo `1329_A_bento_gold_ZH.mp4` (10.87 MB)](./docs/videos/1329_A_bento_gold_ZH.mp4) ｜
> [🚀 Download from Release v1.0.0](https://github.com/pusatpakaiankime-bit/mg-recipe-showcase/releases/tag/v1.0.0)

</div>

---

## Table of Contents

- [Key Features](#key-features)
- [3 Built-in Motion Graphic Templates](#3-built-in-motion-graphic-templates)
- [Real Scrolling Keyframes (Start → Mid → End)](#real-scrolling-keyframes-start--mid--end)
- [Installation](#installation)
- [Quick Start: Agent Trigger Prompts](#quick-start-agent-trigger-prompts)
- [CLI & Batch Production Guide](#cli--batch-production-guide)
- [JSON Spec & Customization](#json-spec--customization)
- [Repository Structure](#repository-structure)
- [Troubleshooting](#troubleshooting)
- [Changelog & License](#changelog--license)

---

## Key Features

- **Dual Prompt Presentation Modes**:
  - `scroll` (**Default**): Displays the **complete verbatim prompt** with crisp hairline dividers, gold section timestamps, subtle keyword highlights, soft top/bottom fade masks, and a right-edge gold scroll indicator—scrolling smoothly from frame 0 to the final frame with **frame 0 immediately usable as a sharp cover thumbnail** (no blank fade-in).
  - `cards`: Segmented highlight cards that auto-scroll to center and illuminate keywords progressively in sync with each cut.
- **Cut-Synced Timeline HUD**: Live Look pill (`3-LOOK FLASH → LOOK A → LOOK B → LOOK C`), active time range chip, segmented progress rail, and subtle beat visualizer stay locked to your video's exact cut timestamps.
- **Spreadsheet-Native 1–3 Input Grid**: Directly maps `product`, `model`, and optional `background` columns. Leave `background: null` and the grid collapses cleanly to a crisp 2-photo layout with zero awkward empty boxes; pass a background image and it seamlessly switches to a 3-tile grid.
- **Clean V1 Video + V2 Music Muxing**: Separate `assets.video` and `assets.audio` fields let you embed a clean, subtitle-free AI output while mixing in your licensed or trending music track.
- **Trilingual Native UI (`zh` / `en` / `ms`)**: Built-in Chinese, English, and Bahasa Malaysia interface chrome with zero stray characters across regions.
- **Deterministic Offline Renderer + Auto Layout Audit**: Headless Chromium + FFmpeg renderer with bundled open-source CJK/Latin fonts and a built-in `--audit` DOM overflow/bounds validator. Strictly avoids blue-purple AI slop palettes.

---

## 3 Built-in Motion Graphic Templates

Switch between **3 genuinely distinct layouts & visual grammars** from the exact same `spec.json` using `--template`:

<p align="center">
  <img src="./docs/images/comparison_3directions.png" alt="Side-by-side comparison of Bento Gold, Editorial Paper, and Studio Pipeline" width="100%" />
</p>

| Template ID | Aesthetic Direction | Layout Grammar | Best For |
|---|---|---|---|
| **`bento_gold`** *(default)* | **Direction A · Editorial Dark Gold Bento** | Left scrolling/synced prompt + bottom adaptive refs + tall right video | Viral AIGC recipe showcases, prompt-in-comments reels |
| **`editorial_paper`** | **Direction B · Warm Paper Lookbook** | Top-left large hero video + top-right taped Polaroid refs + bottom full-width 29px teleprompter | Fashion/apparel lookbooks, high-legibility light-mode feed standout |
| **`studio_pipeline`** | **Direction C · Deep Navy Blueprint Pipeline** | Top horizontal workflow strip + left monitor + right shot inspector & 4-point AI guardrail checklist | Step-by-step tutorials, workflow breakdowns, B2B/creator demos |

<details>
<summary>Expand full-resolution previews of Direction B (Editorial Paper) and Direction C (Studio Pipeline)</summary>
<br/>
<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/images/preview_B_editorial_paper.png" alt="Editorial Paper Lookbook Template" width="100%" /><br/>
      <strong>Direction B · <code>editorial_paper</code></strong>
    </td>
    <td align="center" width="50%">
      <img src="./docs/images/preview_C_studio_pipeline.png" alt="Studio Pipeline Tutorial Template" width="100%" /><br/>
      <strong>Direction C · <code>studio_pipeline</code></strong>
    </td>
  </tr>
</table>
</details>

---

## Real Scrolling Keyframes (Start → Mid → End)

Rendered from real production assets (`#1329 Deep Navy Corduroy 1 Pants 3 Looks`: product 3-view spec sheet + model portrait + full 9-paragraph prompt + raw V1 video + V2 soundtrack):

### English Version (TikTok MY / Reels / Shorts)
<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/images/bento_gold_scroll_en_start.png" alt="EN scroll t=0.0s" width="100%" /><br/>
      <sub><b>00:00</b> · Sharp cover frame, prompt starts cleanly at <code>Setup & Subject</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/images/bento_gold_scroll_en_end.png" alt="EN scroll t=12.6s" width="100%" /><br/>
      <sub><b>00:12</b> · Smoothly finishes at <code>Quality Guardrails</code> alongside Look C outro</sub>
    </td>
  </tr>
</table>

### Chinese Version (Xiaohongshu / Douyin)
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/images/bento_gold_scroll_zh_start.png" alt="ZH scroll t=0.0s" width="100%" /><br/>
      <sub><b>00:00</b> · Cover-ready start frame</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/bento_gold_scroll_zh_mid.png" alt="ZH scroll t=4.2s" width="100%" /><br/>
      <sub><b>00:04</b> · Continuous scroll + Look A sync</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/bento_gold_scroll_zh_end.png" alt="ZH scroll t=12.6s" width="100%" /><br/>
      <sub><b>00:12</b> · Precise landing on final block</sub>
    </td>
  </tr>
</table>

---

## Installation

### Prerequisites
- **Git**
- **[uv](https://docs.astral.sh/uv/)** (automatically handles Python + Playwright dependencies)
- **[FFmpeg & FFprobe](https://ffmpeg.org/)** (frame extraction, H.264 encoding, AAC audio muxing)
- **Browser**: Uses your existing Google Chrome or Microsoft Edge automatically. If neither is installed, run `uv run --with playwright playwright install chromium` once.

### Option 1: One-Click Installer (Recommended)

**Windows (PowerShell)**:
```powershell
# Default: installs to Antigravity (~/.gemini/config/skills/mg-recipe-showcase)
irm https://raw.githubusercontent.com/pusatpakaiankime-bit/mg-recipe-showcase/main/install.ps1 | iex

# Or install to Claude Code / Codex / Cursor:
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git
.\mg-recipe-showcase\install.ps1 -Target claude   # antigravity | claude | codex | cursor
```

**macOS / Linux (Bash)**:
```bash
curl -fsSL https://raw.githubusercontent.com/pusatpakaiankime-bit/mg-recipe-showcase/main/install.sh | bash
# Optional target (claude | codex | cursor):
curl -fsSL https://raw.githubusercontent.com/pusatpakaiankime-bit/mg-recipe-showcase/main/install.sh | bash -s -- claude
```

### Option 2: Manual `git clone`
```bash
# Antigravity
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git ~/.gemini/config/skills/mg-recipe-showcase

# Claude Code
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git ~/.claude/skills/mg-recipe-showcase

# Codex
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git ~/.codex/skills/mg-recipe-showcase
```

Update anytime:
```bash
git -C ~/.gemini/config/skills/mg-recipe-showcase pull --ff-only
```

---

## Quick Start: Agent Trigger Prompts

Once installed, open any new conversation—no file paths needed:

| Goal | Copy-Paste Prompt |
|---|---|
| **From Drive / Sheet ID** | `Turn #1327 into a dark-gold scrolling prompt showcase video (V1 clean video + V2 music) in both ZH and EN.` |
| **From Uploaded Files** | `Package this product photo, model photo, video, and prompt into a scrolling MG recipe showcase (EN + BM).` |
| **Batch Production** | `Batch-render #1327, #1328, and #1330 using mg-recipe-showcase (bento_gold scroll mode) in EN + ZH.` |
| **Switch Visual Template** | `Render this with the editorial_paper lookbook template` or `Use studio_pipeline tutorial template.` |
| **Switch to Card Highlight Mode** | `Use bento_gold in cards mode instead of continuous full-text scroll.` |

---

## CLI & Batch Production Guide

```powershell
$SKILL = "$HOME\.gemini\config\skills\mg-recipe-showcase"

# 1. Automated DOM overflow & bounds audit (must return "issues": [])
uv run --with playwright python "$SKILL\scripts\render.py" --spec project\spec_en.json --template bento_gold --audit

# 2. Export cover, mid, and ending stills for quick visual verification
uv run --with playwright python "$SKILL\scripts\render.py" --spec project\spec_en.json --template bento_gold --stills 0.0,4.2,12.6 --out project\previews

# 3. Render final 1080x1920@30fps H.264 + AAC MP4
uv run --with playwright python "$SKILL\scripts\render.py" --spec project\spec_en.json --template bento_gold --out project\output\final_en.mp4
```

> 💡 **Parallel Multi-Language Renders**: Extracted frames are cached in your OS temp folder (`%TEMP%/mg-recipe-showcase-cache`) and each run binds an ephemeral local port, so you can render ZH, EN, and BM versions simultaneously in parallel shells.

---

## JSON Spec & Customization

See [references/schema_and_templates.md](./references/schema_and_templates.md) for the complete field guide and [examples/spec_scroll_en.json](./examples/spec_scroll_en.json) for a ready-to-edit template.

### Trilingual Localization
| `lang` | UI Labels | Default Input Chips | Target Platforms |
|---|---|---|---|
| `"en"` | English | `01 PRODUCT` / `02 MODEL` / `03 BACKGROUND` | TikTok / Reels / Shorts |
| `"zh"` | Simplified Chinese | `01 商品图` / `02 模特图` / `03 背景图` | Xiaohongshu / Douyin |
| `"ms"` | Bahasa Malaysia | `01 PRODUK` / `02 MODEL` / `03 LATAR` | TikTok MY / Shopee MY |

---

## Repository Structure

```text
mg-recipe-showcase/
├── SKILL.md                             # Agent skill entrypoint & runbook
├── README.md                            # Chinese documentation (primary)
├── README.en.md                         # English documentation
├── CHANGELOG.md                         # Release history (v1.0.0)
├── LICENSE                              # MIT License
├── install.ps1                          # Windows one-click installer
├── install.sh                           # macOS / Linux one-click installer
├── scripts/
│   ├── render.py                        # Deterministic Chromium + FFmpeg CLI renderer
│   └── engine/
│       ├── index.html                   # Renderer host + interactive browser scrubber
│       ├── core/                        # motion.js / text.js / media.js
│       ├── templates/                   # bento_gold.js / editorial_paper.js / studio_pipeline.js
│       └── fonts/                       # Offline CJK & Latin fonts + LICENSES.md + OFL.txt
├── examples/
│   ├── spec_scroll_zh.json              # Canonical ZH scrolling spec
│   └── spec_scroll_en.json              # Canonical EN scrolling spec
├── references/
│   └── schema_and_templates.md          # Complete JSON schema & template guide
└── docs/
    ├── images/                          # 3-template comparison, stills & bilingual GIF
    └── videos/                          # Full 1080×1920 ZH + EN demo MP4s
```

---

## Troubleshooting

- **Don't want to split `promptBlocks` manually?** Pass `"promptText": "Paragraph 1...\n\nParagraph 2..."` and `bento_gold` will auto-split paragraphs for continuous scrolling.
- **No background image in your spreadsheet row?** Set `"background": null`—all 3 templates automatically collapse cleanly to a 2-image layout.
- **Want to fine-tune scroll pacing?** Adjust `scrollHoldStart` (default `0.2s`) and `scrollHoldEnd` (default `0.3s`) in `spec.json`.
- **Playwright browser not found?** `render.py` automatically falls back to system Chrome or Edge; otherwise run `uv run --with playwright playwright install chromium`.

---

## Changelog & License

- Release notes: [CHANGELOG.md](./CHANGELOG.md) (**`v1.0.0`**).
- Code and templates are released under the [MIT License](./LICENSE). Bundled open-source fonts in `scripts/engine/fonts/` remain under their respective licenses (primarily SIL OFL 1.1; see [LICENSES.md](./scripts/engine/fonts/LICENSES.md) and [OFL.txt](./scripts/engine/fonts/OFL.txt)).

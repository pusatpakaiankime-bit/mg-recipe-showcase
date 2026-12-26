<div align="center">

# MG Recipe Showcase · AI 视频配方与教程 MG 展示模板 Skill

**简体中文** | [English](./README.en.md)

[![Version](https://img.shields.io/badge/Version-v1.0.0-DFB15B?style=flat-square)](./CHANGELOG.md)
[![Resolution](https://img.shields.io/badge/Output-1080×1920@30fps-1C3554?style=flat-square)](#核心能力)
[![Languages](https://img.shields.io/badge/UI%20Lang-中文%20%7C%20EN%20%7C%20BM-2F5D62?style=flat-square)](#多语言支持)
[![License](https://img.shields.io/badge/License-MIT-555555?style=flat-square)](./LICENSE)

把 **AI 生成视频**（如一裤三穿、穿搭复刻、电商带货片）一键包装成 **9:16 竖屏「提示词 + 参考图 → 生成视频」MG 展示 / 教程短视频**。<br/>
支持**完整提示词持续平滑滚动**、**时间轴实时联动高亮**、**1~3 张参考图自适应**、**V1 无字原片 + V2 原声配乐混音**，专为小红书 / 抖音 / TikTok MY / Instagram Reels 打造。

<p>
  <img src="./docs/images/demo_bilingual_scroll.gif" alt="中英双版暗金滚动提示词实时预览" width="540" />
</p>

> 🎬 **完整 1080×1920@30fps 带配乐演示 MP4**：
> [📥 中文版成片 `1329_A_bento_gold_ZH.mp4` (10.87 MB)](./docs/videos/1329_A_bento_gold_ZH.mp4) ｜
> [📥 英文版成片 `1329_A_bento_gold_EN.mp4` (11.47 MB)](./docs/videos/1329_A_bento_gold_EN.mp4) ｜
> [🚀 前往 Release v1.0.0 下载全部素材](https://github.com/pusatpakaiankime-bit/mg-recipe-showcase/releases/tag/v1.0.0)

</div>

---

## 目录

- [核心能力](#核心能力)
- [三套内置 MG 模板图文对比](#三套内置-mg-模板图文对比)
- [默认暗金滚动版起止关键帧实拍](#默认暗金滚动版起止关键帧实拍)
- [安装指南](#安装指南)
- [快速上手：AI 对话口令速查](#快速上手ai-对话口令速查)
- [手动命令行与批量复用教程](#手动命令行与批量复用教程)
- [模板与 `spec.json` 关键配置](#模板与-specjson-关键配置)
- [仓库结构](#仓库结构)
- [环境依赖与常见问题](#环境依赖与常见问题)
- [更新日志与许可](#更新日志与许可)

---

## 核心能力

- **两种提示词动效自由切换**：
  - `scroll`（默认）：复刻小红书爆款配方卡手感，将**完整提示词原文**用极细横线分段、暖金色时间标与关键词提亮，在上下柔和渐变遮罩内从第 0 秒到片尾**匀速丝滑滚动**，右侧配细金滚动指示条，且**第 0 帧即高清封面**（零黑屏）。
  - `cards`：分段卡片式高亮，视频切到哪一段自动居中滚动并点亮当前段边框与关键词荧光扫过。
- **时间轴全联动**：顶部 Look 胶囊（如 `三套快闪预览 → LOOK A → LOOK B → LOOK C`）、右上时间区间标签、底部 4 段可视进度轨与音律柱状图全部与视频切镜逐秒同步。
- **表格 4 列直驱，1~3 张参考图自适应**：
  - `product`（商品图，默认白底 `contain` 不裁切三视图）+ `model`（模特图，自动保人脸与头巾构图）+ `background`（背景图，留空自动隐藏不留白框，填入自动切换 3 图网格）。
- **V1 纯净画面 + V2 原声配乐无损混音**：支持 `assets.video` 与 `assets.audio` 独立指定，避免右侧嵌入带字幕原片导致双重叠字，同时保留热门原声音乐。
- **三语原生 UI（`zh` / `en` / `ms`）**：一套引擎同时出**中文（小红书/抖音）**、**英文（TikTok / Reels）**、**马来语（TikTok MY / Shopee）**，零残留错语言字符。
- **内置版面自检 + 离线全字体**：内置 `--audit` 自动拦截越界与文本溢出，仓库自带全套开源离线中英字体（无需外网、零字体漂移），严格避开蓝紫渐变 AI 廉价味。

---

## 三套内置 MG 模板图文对比

同一份 `spec.json` 数据只需修改 `--template` 参数即可无缝切换 **3 套不同构图与美学的模板**：

<p align="center">
  <img src="./docs/images/comparison_3directions.png" alt="三套 MG 模板并排对比：A 暗金 Bento / B 暖纸杂志 / C 深海蓝图工作流" width="100%" />
</p>

| 模板代号 | 视觉方向 | 构图特点 | 最佳适用场景 |
|---|---|---|---|
| **`bento_gold`**（默认） | **方向 A · 暗金高级 Bento** | 左上滚动/联动提示词 + 左下自适应参考图 + 右侧大竖屏成片 | AIGC 爆款配方展示、评论区领提示词、小红书/TikTok 通用 |
| **`editorial_paper`** | **方向 B · 暖纸时尚杂志** | 上左大成片 + 上右贴纸拍立得参考卡 + 下全宽 29px 超大字提词带 | 服装穿搭、电商审美号、亮底强反差高赞干货 |
| **`studio_pipeline`** | **方向 C · 深海蓝图工作流** | 顶部横向输入流程图 + 左监视器成片 + 右实时分镜与 4 项防翻车清单 | 实战教程拆解、工作流教学、B 端工具/案例演示 |

<details>
<summary>点击展开查看 方向 B（暖纸杂志）与 方向 C（深海蓝图）高清单张预览</summary>
<br/>
<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/images/preview_B_editorial_paper.png" alt="方向 B 暖纸时尚杂志工作台" width="100%" /><br/>
      <strong>方向 B · <code>editorial_paper</code>（暖纸时尚杂志工作台）</strong>
    </td>
    <td align="center" width="50%">
      <img src="./docs/images/preview_C_studio_pipeline.png" alt="方向 C 深海蓝图工作流教程面板" width="100%" /><br/>
      <strong>方向 C · <code>studio_pipeline</code>（深海蓝图工作流面板）</strong>
    </td>
  </tr>
</table>
</details>

---

## 默认暗金滚动版起止关键帧实拍

基于真实案例 `#1329 深海军蓝灯芯绒一裤三穿`（`A26.png` 商品三视图 + `model.png` 模特图 + 完整 `R26.txt` 9 段提示词 + V1 纯净原片 + V2 原声音乐）：

### 中文版（小红书 / 抖音）· 第 0.0s → 4.2s → 12.6s 滚动进程
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/images/bento_gold_scroll_zh_start.png" alt="中文滚动版 0.0s 封面帧" width="100%" /><br/>
      <sub><b>00:00</b> · 高清封面起步，完整提示词首段就位</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/bento_gold_scroll_zh_mid.png" alt="中文滚动版 4.2s 中段" width="100%" /><br/>
      <sub><b>00:04</b> · 平滑滚至场景与造型，右侧同步切 Look A</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/images/bento_gold_scroll_zh_end.png" alt="中文滚动版 12.6s 收尾" width="100%" /><br/>
      <sub><b>00:12</b> · 精准落定「质量约束」尾段，Look C 挥手收尾</sub>
    </td>
  </tr>
</table>

### 英文版（TikTok MY / Reels）· 全界面原生英文化，零残留汉字
<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/images/bento_gold_scroll_en_start.png" alt="英文滚动版 0.0s" width="100%" /><br/>
      <sub><b>00:00</b> · <code>2 Ref Photos, 1 Pants → 3 Looks</code> · <code>01 PRODUCT</code> / <code>02 MODEL</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/images/bento_gold_scroll_en_end.png" alt="英文滚动版 12.6s" width="100%" /><br/>
      <sub><b>00:12</b> · 完整英文 9 段原词滚至 <code>Quality Guardrails</code> 精准停稳</sub>
    </td>
  </tr>
</table>

---

## 安装指南

### 环境要求
- **Git**（用于克隆与更新）
- **[uv](https://docs.astral.sh/uv/)**（自动管理 Python 与 Playwright，无需手配虚拟环境）
- **[FFmpeg / FFprobe](https://ffmpeg.org/)**（视频抽帧、H.264 编码与 AAC 配乐混音）
- **浏览器**：本机已安装 Google Chrome 或 Microsoft Edge 即可免下载直用；无系统浏览器时执行一次 `uv run --with playwright playwright install chromium`

### 方式一：一键脚本安装（推荐）

**Windows (PowerShell)**：
```powershell
# 安装到 Antigravity 全局技能目录（~/.gemini/config/skills/mg-recipe-showcase）
irm https://raw.githubusercontent.com/pusatpakaiankime-bit/mg-recipe-showcase/main/install.ps1 | iex

# 或者克隆后指定安装到 Claude Code / Codex / Cursor：
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git
.\mg-recipe-showcase\install.ps1 -Target antigravity   # 可选: antigravity | claude | codex | cursor
```

**macOS / Linux (Bash)**：
```bash
curl -fsSL https://raw.githubusercontent.com/pusatpakaiankime-bit/mg-recipe-showcase/main/install.sh | bash
# 指定其他 Agent 客户端（claude / codex / cursor）：
curl -fsSL https://raw.githubusercontent.com/pusatpakaiankime-bit/mg-recipe-showcase/main/install.sh | bash -s -- claude
```

### 方式二：手动 `git clone`
```bash
# Antigravity
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git ~/.gemini/config/skills/mg-recipe-showcase

# Claude Code
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git ~/.claude/skills/mg-recipe-showcase

# Codex
git clone https://github.com/pusatpakaiankime-bit/mg-recipe-showcase.git ~/.codex/skills/mg-recipe-showcase
```

后续更新技能只需在安装目录运行：
```bash
git -C ~/.gemini/config/skills/mg-recipe-showcase pull --ff-only
```

---

## 快速上手：AI 对话口令速查

安装完成后，**新开任意对话无需再提路径**，直接发素材或报编号即可自动触发 `mg-recipe-showcase`：

| 使用场景 | 直接复制这句话发给 AI |
|---|---|
| **报表格 / 云盘编号出双语** | `把 1327 做成暗金滚动配方视频，V1 纯净画面 + V2 原声音乐，出中英双版` |
| **直接上传图 + 视频 + 提示词** | `用滚动提示词模板做成展示视频，中英双版（附：商品图、模特图、生成视频和提示词原文）` |
| **增加马来语发 TikTok MY** | `这套素材用暗金滚动模板出中文、英文、马来语三版` |
| **多条批量出片** | `批量把 1327、1328、1330 做成暗金滚动配方视频，各出中英双版` |
| **切换杂志风 / 蓝图教程风** | `改用暖纸杂志模板（editorial_paper）重渲一版` 或 `用深海蓝图工作流模板（studio_pipeline）做` |
| **切回分段高亮卡片模式** | `提示词不要全文滚动，改用 bento_gold 的 cards 分段高亮模式` |

---

## 手动命令行与批量复用教程

你也可以不经 AI 对话，直接通过 CLI 批量渲染任意项目目录：

### 第 1 步：准备项目文件夹
```text
my_project/
├── spec.json            # 可直接复制 examples/spec_scroll_zh.json 或 spec_scroll_en.json
└── assets/
    ├── product.png      # 商品图（必填或单图模式二选一）
    ├── model.png        # 模特图（可选，不用填 null）
    ├── background.png   # 背景图（可选，不用填 null 自动隐藏）
    ├── video_v1.mp4     # 纯净无字成片
    └── video_v2.mp4     # 可选外挂配乐/原声视频
```

### 第 2 步：自动版面自检 + 关键帧抽查
```powershell
$SKILL = "$HOME\.gemini\config\skills\mg-recipe-showcase"

# 1. 自动检查全时段文本溢出与卡片越界（输出 issues: [] 即通过）
uv run --with playwright python "$SKILL\scripts\render.py" --spec my_project\spec.json --template bento_gold --audit

# 2. 抽检封面(0s)、中段、尾帧，确认构图与滚动终点
uv run --with playwright python "$SKILL\scripts\render.py" --spec my_project\spec.json --template bento_gold --stills 0.0,4.2,12.6 --out my_project\previews
```

### 第 3 步：渲染 1080×1920@30fps 带配乐完整 MP4
```powershell
uv run --with playwright python "$SKILL\scripts\render.py" --spec my_project\spec.json --template bento_gold --out my_project\output\final_zh.mp4
```

> 💡 **并行渲染加速**：帧缓存写入系统临时目录（`%TEMP%/mg-recipe-showcase-cache`），服务端口自动随机分配，你可以同时开多个终端并行渲中/英/马来语版本，互不冲突。

---

## 模板与 `spec.json` 关键配置

完整参数表见 [references/schema_and_templates.md](./references/schema_and_templates.md)，精简范例见 [examples/spec_scroll_zh.json](./examples/spec_scroll_zh.json) 与 [examples/spec_scroll_en.json](./examples/spec_scroll_en.json)。

```json
{
  "lang": "zh",
  "template": "bento_gold",
  "promptMode": "scroll",
  "duration": 13.0,
  "title": "两张参考图，一条裤子穿出三套造型",
  "highlight": "穿出三套造型",
  "subtitle": "固定 1.15m 低平机位 · 硬切换装不穿模",
  "assets": {
    "product": "assets/product.png",
    "model": "assets/model.png",
    "background": null,
    "video": "assets/video_v1.mp4",
    "audio": "assets/video_v2.mp4"
  },
  "promptBlocks": [
    {
      "heading": "主体与开场",
      "sub": "图1商品 + 图2模特",
      "text": "13秒，9:16竖屏，真人手机穿搭短视频...",
      "keywords": ["@图片1", "@图片2"]
    }
  ],
  "segments": [
    { "start": 0.0, "end": 3.0, "tag": "三套快闪预览" },
    { "start": 3.0, "end": 6.0, "tag": "LOOK A · 休闲穿搭" }
  ]
}
```

### 多语言支持
| `lang` 值 | 界面标签语言 | 默认参考图角标 | 适用平台 |
|---|---|---|---|
| `"zh"` | 简体中文 | `01 商品图` / `02 模特图` / `03 背景图` | 小红书 / 抖音 / 视频号 |
| `"en"` | English | `01 PRODUCT` / `02 MODEL` / `03 BACKGROUND` | TikTok / Instagram Reels / Shorts |
| `"ms"` | Bahasa Malaysia | `01 PRODUK` / `02 MODEL` / `03 LATAR` | TikTok MY / Shopee MY |

---

## 仓库结构

```text
mg-recipe-showcase/
├── SKILL.md                             # Agent 技能核心入口与执行规范
├── README.md                            # 简体中文完整文档
├── README.en.md                         # English full documentation
├── CHANGELOG.md                         # 版本更新日志（v1.0.0）
├── LICENSE                              # MIT 开源许可
├── install.ps1                          # Windows 一键安装脚本
├── install.sh                           # macOS / Linux 一键安装脚本
├── scripts/
│   ├── render.py                        # 确定性 Chromium + FFmpeg 渲染 CLI
│   └── engine/
│       ├── index.html                   # 渲染宿主 + 交互式时间轴预览条
│       ├── core/                        # motion.js / text.js / media.js
│       ├── templates/                   # bento_gold.js / editorial_paper.js / studio_pipeline.js
│       └── fonts/                       # 全套离线中英字体 + LICENSES.md + OFL.txt
├── examples/
│   ├── spec_scroll_zh.json              # 中文暗金滚动范例配置
│   └── spec_scroll_en.json              # 英文暗金滚动范例配置
├── references/
│   └── schema_and_templates.md          # 完整 JSON 字段与多模板定制手册
└── docs/
    ├── images/                          # 三方向对比图、关键帧截图与双语动态 GIF
    └── videos/                          # 1080×1920 中英双版完整带配乐演示 MP4
```

---

## 环境依赖与常见问题

- **提示词太短滚不动或太长滚太快？**
  - `scroll` 模式会根据 `promptBlocks` 总高度自动在 `scrollHoldStart`（默认 `0.2s`）到 `duration - scrollHoldEnd`（默认 `0.3s`）之间精确匀速滚完最后一字；如果提示词很短不需要滚动，可切 `"promptMode": "cards"`。
- **不想手动拆 `promptBlocks` 段落？**
  - 直接把整段原文放进 `"promptText": "第一段...\n\n第二段..."`，引擎会自动按空行/换行拆成滚动段落。
- **没有单独的背景图怎么办？**
  - 把 `"background": null` 即可，三套模板都会自动收缩成精致双图排版，绝不留空框。
- **Playwright 提示找不到浏览器？**
  - `render.py` 优先复用本机 Chrome 或 Edge；如仍缺失，运行一次 `uv run --with playwright playwright install chromium`。

---

## 更新日志与许可

- 版本历史见 [CHANGELOG.md](./CHANGELOG.md)（当前版本 **`v1.0.0`**）。
- 本项目代码与模板遵循 [MIT License](./LICENSE)；`scripts/engine/fonts/` 下打包的第三方开源字体遵循各自许可（主要为 SIL OFL 1.1），详见 [LICENSES.md](./scripts/engine/fonts/LICENSES.md) 与 [OFL.txt](./scripts/engine/fonts/OFL.txt)。

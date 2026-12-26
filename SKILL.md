---
name: mg-recipe-showcase
description: >-
  将 AI 生成视频（如一裤三穿、穿搭复刻、电商带货片）包装成 9:16 竖屏「提示词 + 参考图 → 生成视频」MG 配方展示 / 教程短视频（1080×1920@30fps，支持持续平滑滚动完整提示词、时间轴联动高亮、自适应 1~3 张参考图、V1 纯净画面 + V2 原声配乐混音、中文/英文/马来语多版本）。当用户要求“做暗金滚动配方”“做滚动提示词展示视频”“把这条/这个编号做成配方展示卡”“做中英双版展示模板”“用 bento_gold / editorial_paper / studio_pipeline 模板出片”，或发送表格截图（含 product / model / BACKGROUND / video 列）或编号（如 1327、1328、1329）要求包装成小红书 / 抖音 / TikTok MY / Reels 案例展示视频时激活此技能。
metadata:
  version: "1.0.0"
---

# MG 配方展示 / 教程视频制作（MG Recipe Showcase）

本技能内置确定性 9:16 竖屏 Motion Graphic 渲染引擎（[scripts/render.py](./scripts/render.py) + [scripts/engine/](./scripts/engine/) + 离线字体库），把「**提示词 + 参考图（商品 / 模特 / 可选背景）→ AI 成片**」一键渲染成 1080×1920@30fps 带配乐 MP4。

默认采用用户偏好的 **方向 A 暗金 Bento 完整原文平滑滚动版**（`bento_gold` + `promptMode: "scroll"`）：第 0 帧即高清封面，左侧完整提示词在上下渐变遮罩内持续匀速平滑滚动，右侧纯净展示成片并同步联动 Look 胶囊与分段进度轨。

---

## 三套内置模板

| 模板 ID | 风格与构图 | 提示词展示方式 | 适用场景 |
|---|---|---|---|
| **`bento_gold`**（默认） | 暗金高级 Bento 三联卡：左上提示词 + 左下参考图 + 右侧大成片 | 默认 `scroll`（完整原文持续平滑滚动）；可选 `cards`（分段高亮卡） | 小红书 / 抖音 / TikTok MY 高质感 AIGC 配方展示 |
| `editorial_paper` | 暖纸时尚杂志工作台：上左大成片 + 上右拍立得参考卡 + 下全宽大字提词带 | 分段大字 + 陶土红荧光笔逐词高亮 | 穿搭审美号、大字易读干货 |
| `studio_pipeline` | 深海蓝图工作流：顶部横向输入管线 + 左监视器 + 右实时分镜与防翻车清单 | 当前段高亮 + 4 项控稳清单实时亮灯 | 实战教程拆解、工作流教学 |

完整 `spec.json` 字段与调参手册见 [references/schema_and_templates.md](./references/schema_and_templates.md)；中英文范例见 [examples/spec_scroll_zh.json](./examples/spec_scroll_zh.json) 与 [examples/spec_scroll_en.json](./examples/spec_scroll_en.json)。

---

## 标准执行流程

### 第一步：收集与整理素材
支持三种输入来源：
1. **用户本地文件 / 对话上传**：直接获取商品图、模特图（可选）、背景图（可选）、成片视频、配乐/原声、提示词原文。
2. **表格截图或任务编号（如 `1327`、`1328`、`1329`）**：若已连接 `gdrive`（优先只读命令 `gdrive readonly search`），检索对应编号教学包（如 `一裤三穿教学包`）和 `JM-*-v1.mp4` / `JM-*-v2.mp4`，将素材下载到项目临时目录（如 `<工作目录>/projects/<任务名>/assets/`）。
3. **音画组合默认规则（重要）**：
   - 若同时存在 **V1 无字原片** 与 **V2 含配乐/叠字版**：默认 `assets.video` 用 **V1 纯净无字原片**、`assets.audio` 用 **V2 原声音轨**，避免右侧视频内部叠字与外框 MG 胶囊重复。
   - 若只有单支视频：`assets.audio` 省略即可，自动复用 `assets.video` 原音轨。

### 第二步：核对视频真实时长与切镜时间点
1. 用 `ffprobe` 查出视频精确 `duration`（秒）。
2. 若需要精确对齐顶部 Look 胶囊与底部进度轨分段，用 `read_file` 观看目标视频（1 FPS），确认各造型切换的精确秒数（例如 `0–3s / 3–6s / 6–9s / 9–13s`），写入 `segments[]`。

### 第三步：编写 `spec.json`（单语或多语）
- **核心映射**（对应表格 4 列）：
  - `assets.product` ← 商品图（默认 `productFit: "contain"`, `productBg: "#FFFFFF"`，保证多视图不裁切）
  - `assets.model` ← 模特图（默认 `modelFit: "cover"`, `modelFocus: "50% 18%"`，保人脸头巾不切顶；无模特时设为 `null`）
  - `assets.background` ← 背景图（无背景图设为 `null`，模板自动 2 图布局不留白框；填入路径时自动切 3 图布局）
  - `assets.video` / `assets.audio` ← 画面与音轨路径（相对 `spec.json` 或绝对路径）
- **语言与国际化**：
  - 中文小红书/抖音：`"lang": "zh"`
  - 英文 TikTok MY / Reels：`"lang": "en"`（将 `badge`、`title`、`highlight`、`subtitle`、`promptBlocks`、`segments`、`footerRight` 全部地道英文化，确保零残留汉字）
  - 马来语 TikTok MY / Shopee：`"lang": "ms"`
- **滚动提示词写法（默认 `promptMode: "scroll"`）**：
  - 将完整原词拆成自然段落放入 `promptBlocks[]`（每段含 `heading`、`sub`、`text`、`keywords[]`），或直接填 `promptText` 纯文本由引擎自动按段落切分。
  - `highlight` 必须精确匹配 `title` 中的完整子串，避免渐变下划线切错字。

### 第四步：自动版面自检 + 关键帧抽查（必做）
在渲染完整视频前，先跑零溢出/零越界检查并抽首尾中关键帧人工用 `read_file` 核眼：

```powershell
$SKILL = "C:\Users\user\.gemini\config\skills\mg-recipe-showcase"

# 1. 自动版面审计（必须返回 issues: []）
uv run --with playwright python "$SKILL\scripts\render.py" --spec "<spec.json>" --template bento_gold --audit

# 2. 抽检封面帧(0s)、中段、收尾帧，确认无裁切、无错字、滚动落点刚好到底
uv run --with playwright python "$SKILL\scripts\render.py" --spec "<spec.json>" --template bento_gold --stills 0.0,4.2,12.6 --out "<项目>/previews"
```

用 `read_file` 打开抽出的静帧检查：
- 标题是否单行居中、高亮下划线是否精准落位；
- 第 `0.00s` 帧是否为清晰封面（无黑屏淡入）；
- 尾帧（`duration - 0.4s`）是否刚好停在最后一段且无大片空白；
- 英文/马来语版本是否存在任何残留汉字或标签越界。

### 第五步：渲染完整 MP4 并回看验收
多版本（如中英双版）可并行调用两个命令同时渲染（帧缓存位于系统临时目录，端口自动分配，互不冲突）：

```powershell
uv run --with playwright python "$SKILL\scripts\render.py" --spec "<spec.json>" --template bento_gold --out "<输出路径>.mp4"
```

**交付前必须验收**：
1. 用 `ffprobe` 核实输出为 `1080×1920`、`30fps`、`h264` + `aac`，时长与素材匹配；
2. 用 `read_file`（`FPS: 1`, `ContentLayers: ["frames", "audio"]`）完整回看每一支输出 MP4，确认滚动顺滑、Look 胶囊与视频切镜严丝合缝、音乐清晰无断音。

---

## 注意事项与排障
- **严禁蓝紫 AI 味**：内置三套模板色板（暗金 `bento_gold` / 暖纸 `editorial_paper` / 深海平涂 `studio_pipeline`）均已规避蓝紫渐变和霓虹发光，改色时保持克制。
- **浏览器依赖**：[scripts/render.py](./scripts/render.py) 自动优先调用本机 Chrome 或 Edge（无需额外下载 Playwright 浏览器）；帧缓存自动写入系统 `%TEMP%\mg-recipe-showcase-cache`，不会污染技能目录。
- **速度微调**：想让滚动稍晚起步或更早停稳，调整 `spec.json` 顶层的 `scrollHoldStart`（默认 `0.2` 秒）和 `scrollHoldEnd`（默认 `0.3` 秒）。

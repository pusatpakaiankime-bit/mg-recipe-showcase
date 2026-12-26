# `spec.json` 字段手册与模板定制参考

## 一、完整 `spec.json` 结构

```json
{
  "id": "project-unique-id",
  "lang": "zh",
  "template": "bento_gold",
  "promptMode": "scroll",
  "scrollHoldStart": 0.2,
  "scrollHoldEnd": 0.3,
  "width": 1080,
  "height": 1920,
  "fps": 30,
  "duration": 13.0,
  "bpm": 120,
  "badge": "AI 穿搭配方 · #1329",
  "title": "两张参考图，一条裤子穿出三套造型",
  "highlight": "穿出三套造型",
  "subtitle": "固定 1.15m 低平机位 · 硬切换装不穿模",
  "modelLabel": "HappyWan 全能参考",
  "footerRight": "完整原文见评论区",
  "ui": {
    "promptSub": "完整提示词",
    "footerLeftLead": "THE PROMPT",
    "footerLeftBody": "完整原词滚动预览 · 所见即所得"
  },
  "assets": {
    "product": "assets/product.png",
    "model": "assets/model.png",
    "background": null,
    "video": "assets/video_v1.mp4",
    "audio": "assets/video_v2.mp4",
    "productFit": "contain",
    "productBg": "#FFFFFF",
    "modelFit": "cover",
    "modelFocus": "50% 18%",
    "backgroundFit": "cover",
    "backgroundFocus": "50% 50%"
  },
  "promptBlocks": [
    {
      "heading": "主体与开场",
      "sub": "图1商品 + 图2模特",
      "text": "完整段落正文...",
      "keywords": ["关键词1", "关键词2"]
    }
  ],
  "segments": [
    { "start": 0.0, "end": 3.0, "tag": "三套快闪预览" },
    { "start": 3.0, "end": 6.0, "tag": "LOOK A · 休闲穿搭" }
  ]
}
```

---

## 二、关键字段说明

### 1. 参考图自适应规则（`assets` 或 `inputs[]`）
- **1 张图**：仅填 `product`（或 `model`）→ `bento_gold` 自动铺满单格；`editorial_paper` 自动单张大拍立得；`studio_pipeline` 顶部单输入节点。
- **2 张图（最常见）**：填 `product` + `model`，`background` 留 `null` → 自动左右双卡并排，绝不出现空白占位框。
- **3 张图**：同时填 `product` + `model` + `background` → `bento_gold` 自动切换为「上 2（商品+模特）+ 下 1（横向背景）」三格网格；`editorial_paper` 自动切 3 张叠卡；`studio_pipeline` 自动插入 `INPUT 03`。
- 若需要自定义任意角色名或超过 3 张图，可直接提供 `inputs: [{ badge, labelZh, labelEn, labelMs, src, fit, focus, bg }]` 覆盖 `assets` 自动归一化。

### 2. 提示词展示模式（仅 `bento_gold`）
- `"promptMode": "scroll"`（默认）：渲染 `promptBlocks[]`（或自动按换行拆分 `promptText` 字符串），以极细横线分隔，在上下柔和渐变遮罩内于 `scrollHoldStart` 到 `duration - scrollHoldEnd` 期间持续平滑向上滚动，第 0 帧即为完整清晰封面。
- `"promptMode": "cards"`：渲染 `segments[]` 为分段卡片，随播放时间自动居中滚动并点亮当前段边框 + 逐词高亮 `keywords[]`；顶部显示 `globalLocks[]`（建议 3 个短词确保单行排布）。

### 3. 多语言支持（`lang`）
- `"zh"`：默认中文界面（`完整提示词`、`N 张参考图`、`01 商品图`、`02 模特图`、`03 背景图`、`生成效果`）。
- `"en"`：全英文界面（`Timeline Script`、`N Ref Photos`、`01 PRODUCT`、`02 MODEL`、`03 BACKGROUND`、`AI Output`），标题字号自动微调为 `50px` 适配英文词宽。
- `"ms"`：马来语界面（`Prompt Penuh`、`N Gambar Rujukan`、`01 PRODUK`、`02 MODEL`、`03 LATAR`、`Hasil Video AI`）。
- 任意字段均可通过 `spec.ui` 对象按需覆盖。

### 4. `render.py` 命令行参数

| 参数 | 说明 |
|---|---|
| `--spec <path>` | 必填，项目 `spec.json` 路径 |
| `--template <name>` | 可选覆盖模板：`bento_gold` / `editorial_paper` / `studio_pipeline` |
| `--out <path>` | 输出 `.mp4` 文件路径；配合 `--stills` 时为输出图片目录 |
| `--stills 0.0,4.2,12.6` | 仅导出指定秒数的 PNG 关键帧用于快速审图 |
| `--audit` | 仅运行版面越界/文本溢出自检，无问题返回退出码 0 |
| `--fps 30` | 覆盖帧率（默认 30） |
| `--crf 16` | x264 画质参数（数值越小画质越高，默认 16） |
| `--no-audio` | 导出静音视频 |

---

## 三、模板扩展说明（`editorial_paper` 与 `studio_pipeline`）
- `editorial_paper` 和 `studio_pipeline` 读取 `segments[]`（每段含 `start`, `end`, `tag`, `shortTag`, `title`, `text`, `keywords[]`）；`editorial_paper` 底部展示 `globalLocks[]`，`studio_pipeline` 右下展示 `constraints[]`（4 项 `{ label, desc }`，配合 `segments[].activeConstraints` 数组索引在对应片段亮灯）。
- 若从 `bento_gold` 的 `scroll` 切换到 `editorial_paper` / `studio_pipeline`，确保 `segments[]` 中每段包含 `text` 与 `keywords[]`。

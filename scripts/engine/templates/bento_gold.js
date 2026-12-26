// Direction A: 暗金高级 Bento 三联卡 (bento_gold)
// Upgraded showcase template: Editorial dark-gold ink palette, exact title accent,
// real-time timestamp-synced prompt highlighting, adaptive 1/2/3 reference grid,
// segmented video progress rail + beat equalizer.

import {
  MO,
  clamp,
  lerp,
  seg,
  formatTime,
  formatRange,
  getActiveSegmentIndex,
  getSegmentLocalProgress,
  normalizeInputs,
} from '/core/motion.js';
import { escapeHtml, renderHighlightedTitle, renderPromptBody } from '/core/text.js';

export function createBentoGoldTemplate(stage, spec, framePlayer) {
  const duration = Number(spec.duration || 13);
  const bpm = Number(spec.bpm || 120);
  const lang = (spec.lang || 'zh').toLowerCase();
  const isEn = lang === 'en';
  const isMs = lang === 'ms' || lang === 'bm';
  const isLatin = isEn || isMs;
  const ui = {
    promptSub: isMs ? 'Prompt Penuh' : isEn ? 'Timeline Script' : '完整提示词',
    inputsSub: isMs
      ? (n) => `${n} Gambar Rujukan`
      : isEn
        ? (n) => `${n} Ref Photo${n > 1 ? 's' : ''}`
        : (n) => `${n} 张参考图`,
    videoSub: isMs ? 'Hasil Video AI' : isEn ? 'AI Output' : '生成效果',
    footerLeftLead: 'THE PROMPT',
    footerLeftBody: isMs
      ? 'Prompt penuh bergulir lancar · Apa dilihat itu terhasil'
      : isEn
        ? 'Full verbatim script · Smooth live scroll'
        : '完整原词滚动预览 · 所见即所得',
    footerRightDefault: isMs ? 'Prompt penuh di komen' : isEn ? 'Full prompt in comments' : '完整原文见评论区',
    modelDefault: isLatin ? '9:16 · AI Native' : '9:16 · AI 直出',
    ...(spec.ui || {}),
  };
  const segments = spec.segments || [];
  const rawPromptBlocks =
    Array.isArray(spec.promptBlocks) && spec.promptBlocks.length > 0
      ? spec.promptBlocks
      : typeof spec.promptText === 'string' && spec.promptText.trim()
        ? spec.promptText
            .trim()
            .split(/\r?\n\s*\r?\n|\r?\n/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map((text) => ({ text }))
        : null;
  const promptBlocks = rawPromptBlocks;
  const promptMode = spec.promptMode || (promptBlocks ? 'scroll' : 'cards');
  const inputs = normalizeInputs(spec);
  const globalLocks = spec.globalLocks || [];

  let els = {};
  let segTops = [];
  let segHeights = [];
  let viewportHeight = 560;
  let trackTotalHeight = 0;

  function buildStyles() {
    return `
      .tpl-a {
        width: 100%;
        height: 100%;
        position: relative;
        background: #0D0E11;
        color: #F4EFE6;
        overflow: hidden;
        font-family: 'StudioSans', 'StudioCN', sans-serif;
      }
      /* Warm dark-gold ambient light arcs (strictly zero blue-purple) */
      .tpl-a .bg-glow-top {
        position: absolute;
        left: -180px;
        top: -260px;
        width: 1440px;
        height: 760px;
        background: radial-gradient(ellipse at 50% 35%, rgba(217, 168, 78, 0.16) 0%, rgba(168, 118, 44, 0.06) 44%, transparent 72%);
        pointer-events: none;
      }
      .tpl-a .bg-glow-bottom {
        position: absolute;
        right: -240px;
        bottom: -220px;
        width: 1120px;
        height: 920px;
        background: radial-gradient(ellipse at 62% 58%, rgba(206, 152, 66, 0.11) 0%, rgba(120, 82, 30, 0.04) 48%, transparent 72%);
        pointer-events: none;
      }
      .tpl-a .bg-grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(rgba(235, 210, 160, 0.028) 1px, transparent 1px),
          linear-gradient(90deg, rgba(235, 210, 160, 0.028) 1px, transparent 1px);
        background-size: 54px 54px;
        mask-image: linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.08) 65%, transparent 100%);
        pointer-events: none;
      }

      /* Header zone: y 112..312 */
      .tpl-a .header {
        position: absolute;
        left: 44px;
        right: 44px;
        top: 108px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .tpl-a .eyebrow-pill {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 7px 18px;
        border-radius: 999px;
        background: rgba(217, 168, 78, 0.10);
        border: 1px solid rgba(217, 168, 78, 0.30);
        color: #E5BF72;
        font-size: 19px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 18px;
      }
      .tpl-a .eyebrow-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #E5BF72;
        box-shadow: 0 0 10px rgba(229, 191, 114, 0.7);
      }
      .tpl-a .main-title {
        font-size: ${isLatin ? '50px' : '54px'};
        font-weight: 900;
        line-height: 1.20;
        letter-spacing: ${isLatin ? '-0.02em' : '-0.01em'};
        color: #F7F3EA;
        white-space: nowrap;
      }
      .tpl-a .title-accent {
        position: relative;
        display: inline-block;
        background: linear-gradient(180deg, #F8DDA1 0%, #DCA343 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        padding-bottom: 6px;
      }
      .tpl-a .title-accent::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(90deg, #E5B75E 0%, #F9E3B2 55%, #C98E34 100%);
        transform-origin: left center;
        transform: scaleX(var(--underline-scale, 1));
      }
      .tpl-a .subtitle {
        margin-top: 14px;
        font-size: 25px;
        font-weight: 500;
        color: #B6AFA2;
        letter-spacing: 0.03em;
      }

      /* Main Bento Grid: y 332..1592 (1260px tall, safe top/bottom margins) */
      .tpl-a .bento {
        position: absolute;
        left: 40px;
        right: 40px;
        top: 332px;
        height: 1260px;
        display: grid;
        grid-template-columns: 422px 1fr;
        gap: 18px;
      }

      .tpl-a .col-left {
        display: flex;
        flex-direction: column;
        height: 100%;
        gap: 0;
      }

      .tpl-a .card {
        background: linear-gradient(180deg, rgba(27, 29, 35, 0.94) 0%, rgba(19, 20, 25, 0.96) 100%);
        border: 1px solid rgba(224, 182, 104, 0.22);
        border-radius: 24px;
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 240, 205, 0.08);
        position: relative;
        overflow: hidden;
      }

      .tpl-a .card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 20px 13px;
        border-bottom: 1px solid rgba(255, 242, 212, 0.08);
      }
      .tpl-a .card-head-left {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .tpl-a .step-num {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: rgba(223, 177, 91, 0.16);
        border: 1.5px solid rgba(223, 177, 91, 0.72);
        color: #F1CB7A;
        font-size: 16px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .tpl-a .card-title-en {
        font-size: 19px;
        font-weight: 800;
        color: #F4EFE6;
        letter-spacing: 0.01em;
      }
      .tpl-a .card-title-zh {
        font-size: 16px;
        font-weight: 600;
        color: #A49C8F;
      }
      .tpl-a .sync-chip {
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(223, 177, 91, 0.14);
        border: 1px solid rgba(223, 177, 91, 0.36);
        color: #F2CC7C;
        font-family: 'StudioMono', 'StudioCN', sans-serif;
        font-size: 15px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      /* Card 1: Prompt timeline */
      .tpl-a .card-prompt {
        height: 822px;
        display: flex;
        flex-direction: column;
      }
      .tpl-a .lock-strip {
        display: flex;
        flex-wrap: nowrap;
        gap: 6px;
        padding: 10px 16px;
        background: rgba(255, 248, 232, 0.025);
        border-bottom: 1px solid rgba(255, 242, 212, 0.07);
      }
      .tpl-a .lock-tag {
        font-size: 12.5px;
        font-weight: 600;
        color: #D2C9B8;
        background: rgba(255, 255, 255, 0.055);
        border: 1px solid rgba(223, 177, 91, 0.22);
        border-radius: 7px;
        padding: 3px 8px;
        white-space: nowrap;
      }
      .tpl-a .prompt-viewport {
        flex: 1;
        position: relative;
        overflow: hidden;
        padding: 0 20px 0 18px;
      }
      .tpl-a .prompt-fade-top {
        position: absolute;
        left: 0; right: 0; top: 0;
        height: 44px;
        background: linear-gradient(180deg, #181A20 12%, rgba(24, 26, 32, 0.72) 55%, transparent 100%);
        z-index: 4;
        pointer-events: none;
      }
      .tpl-a .prompt-fade-bottom {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        height: 58px;
        background: linear-gradient(0deg, #14151A 18%, rgba(20, 21, 26, 0.76) 58%, transparent 100%);
        z-index: 4;
        pointer-events: none;
      }
      .tpl-a .scroll-rail {
        position: absolute;
        right: 7px;
        top: 18px;
        bottom: 18px;
        width: 3px;
        border-radius: 999px;
        background: rgba(255, 244, 218, 0.08);
        z-index: 5;
        pointer-events: none;
      }
      .tpl-a .scroll-thumb {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 74px;
        border-radius: 999px;
        background: linear-gradient(180deg, #F7DC9C 0%, #D49A37 100%);
        box-shadow: 0 0 8px rgba(229, 187, 102, 0.45);
      }
      /* Continuous smooth-scroll full prompt blocks (matching XHS reference flow) */
      .tpl-a .prompt-track.mode-scroll {
        position: relative;
        padding: 24px 10px 64px 2px;
        display: flex;
        flex-direction: column;
        gap: 0;
        will-change: transform;
      }
      .tpl-a .scroll-block {
        padding: 18px 0 20px;
        border-bottom: 1px solid rgba(255, 240, 205, 0.12);
      }
      .tpl-a .scroll-block:first-child {
        padding-top: 4px;
      }
      .tpl-a .scroll-block:last-child {
        border-bottom: none;
        padding-bottom: 12px;
      }
      .tpl-a .scroll-block-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 9px;
        font-family: 'StudioMono', 'StudioCN', sans-serif;
        font-size: ${isLatin ? '17.5px' : '19px'};
        font-weight: 800;
        color: #EBC36E;
        letter-spacing: 0.02em;
      }
      .tpl-a .scroll-block-head .sep {
        color: rgba(235, 195, 110, 0.45);
        font-weight: 500;
      }
      .tpl-a .scroll-block-head .sub-tag {
        font-family: 'StudioSans', 'StudioCN', sans-serif;
        font-size: ${isLatin ? '14.5px' : '15.5px'};
        font-weight: 700;
        color: #C7BFA9;
      }
      .tpl-a .scroll-block-body {
        font-size: ${isLatin ? '19.5px' : '21px'};
        line-height: ${isLatin ? '1.58' : '1.68'};
        color: #EFEAE0;
        font-weight: 500;
        word-break: break-word;
      }
      .tpl-a .scroll-block-body .kw {
        background: transparent;
        color: #F7DA96;
        font-weight: 700;
        padding: 0 1px;
      }
      .tpl-a .prompt-track {
        position: relative;
        padding: 18px 0 80px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        will-change: transform;
      }
      .tpl-a .seg-item {
        position: relative;
        padding: 14px 15px 15px 18px;
        border-radius: 15px;
        border: 1px solid rgba(255, 245, 224, 0.07);
        background: rgba(255, 255, 255, 0.025);
        opacity: 0.36;
        transform-origin: left center;
      }
      .tpl-a .seg-item.is-active {
        opacity: 1;
        background: linear-gradient(135deg, rgba(223, 177, 91, 0.14) 0%, rgba(223, 177, 91, 0.04) 100%);
        border-color: rgba(229, 187, 102, 0.56);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
      }
      .tpl-a .seg-item.is-done {
        opacity: 0.44;
      }
      .tpl-a .seg-bar {
        position: absolute;
        left: 0;
        top: 12px;
        bottom: 12px;
        width: 4px;
        border-radius: 0 3px 3px 0;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
      }
      .tpl-a .seg-bar-fill {
        width: 100%;
        height: 0%;
        background: linear-gradient(180deg, #FAE2A6 0%, #D9A03C 100%);
      }
      .tpl-a .seg-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 7px;
      }
      .tpl-a .seg-time {
        font-family: 'StudioMono', sans-serif;
        font-size: 16px;
        font-weight: 800;
        color: #E8C06C;
        letter-spacing: 0.03em;
      }
      .tpl-a .seg-badge {
        font-size: 14px;
        font-weight: 700;
        color: #EFEAE0;
        background: rgba(255, 255, 255, 0.09);
        padding: 2px 9px;
        border-radius: 6px;
      }
      .tpl-a .seg-item.is-active .seg-badge {
        background: #DFB15B;
        color: #121215;
      }
      .tpl-a .seg-body {
        font-size: ${isLatin ? '17.5px' : '19px'};
        line-height: ${isLatin ? '1.46' : '1.52'};
        color: #EDE7DC;
        font-weight: 500;
        word-break: break-word;
      }
      .tpl-a .seg-body .kw {
        background: transparent;
        color: inherit;
        border-radius: 4px;
        padding: 0 2px;
      }
      .tpl-a .seg-item.is-active .seg-body .kw.lit {
        background: rgba(229, 187, 102, 0.26);
        color: #FFF0C8;
        font-weight: 700;
        box-shadow: inset 0 -2px 0 rgba(229, 187, 102, 0.85);
      }

      /* Plus divider */
      .tpl-a .plus-row {
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
      }
      .tpl-a .plus-badge {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: #1C1E24;
        border: 1.5px solid rgba(229, 187, 102, 0.6);
        color: #EFC978;
        font-size: 20px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        box-shadow: 0 4px 14px rgba(0,0,0,0.45);
      }

      /* Card 2: Adaptive 1/2/3 reference inputs */
      .tpl-a .card-inputs {
        height: 402px;
        display: flex;
        flex-direction: column;
      }
      .tpl-a .inputs-grid {
        flex: 1;
        padding: 14px 16px 16px;
        display: grid;
        gap: 12px;
      }
      .tpl-a .inputs-grid.count-1 { grid-template-columns: 1fr; }
      .tpl-a .inputs-grid.count-2 { grid-template-columns: 1fr 1fr; }
      .tpl-a .inputs-grid.count-3 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 116px; }
      .tpl-a .inputs-grid.count-3 .ref-tile:nth-child(3) { grid-column: 1 / -1; }

      .tpl-a .ref-tile {
        position: relative;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(255, 244, 218, 0.14);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tpl-a .ref-tile img {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tpl-a .ref-chip {
        position: absolute;
        left: 9px;
        bottom: 9px;
        background: rgba(14, 15, 19, 0.84);
        border: 1px solid rgba(229, 187, 102, 0.42);
        color: #F6EBD4;
        padding: 4px 10px;
        border-radius: 8px;
        font-size: 13.5px;
        font-weight: 700;
        letter-spacing: 0.03em;
        backdrop-filter: blur(6px);
      }

      /* Card 3: Right tall output video */
      .tpl-a .card-video {
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      .tpl-a .video-stage {
        flex: 1;
        margin: 12px 14px 10px;
        border-radius: 18px;
        overflow: hidden;
        position: relative;
        background: #08090B;
        border: 1px solid rgba(255, 245, 224, 0.10);
      }
      .tpl-a .video-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tpl-a .live-look-pill {
        position: absolute;
        left: 14px;
        top: 14px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 14px;
        border-radius: 999px;
        background: rgba(14, 15, 19, 0.78);
        border: 1px solid rgba(229, 187, 102, 0.55);
        color: #FAF3E3;
        font-size: 16px;
        font-weight: 700;
        backdrop-filter: blur(8px);
      }
      .tpl-a .live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #64B5A6;
        box-shadow: 0 0 8px #64B5A6;
      }

      /* Segmented Progress Rail Footer */
      .tpl-a .player-footer {
        padding: 6px 18px 18px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .tpl-a .seg-rail {
        display: flex;
        gap: 6px;
        height: 8px;
        width: 100%;
      }
      .tpl-a .seg-rail-slot {
        position: relative;
        background: rgba(255, 248, 232, 0.14);
        border-radius: 999px;
        overflow: hidden;
      }
      .tpl-a .seg-rail-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #D59B38 0%, #F7DC9C 100%);
      }
      .tpl-a .player-meta-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tpl-a .player-time-group {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .tpl-a .play-tri {
        width: 0; height: 0;
        border-top: 6px solid transparent;
        border-bottom: 6px solid transparent;
        border-left: 10px solid #EBC574;
      }
      .tpl-a .timecode {
        font-family: 'StudioMono', sans-serif;
        font-size: 19px;
        font-weight: 700;
        color: #EFEAE0;
        font-variant-numeric: tabular-nums;
      }
      .tpl-a .timecode span {
        color: #8E887D;
        font-weight: 500;
      }
      .tpl-a .eq-bars {
        display: flex;
        align-items: flex-end;
        gap: 4px;
        height: 20px;
      }
      .tpl-a .eq-bar {
        width: 4px;
        border-radius: 2px;
        background: #E5B960;
        height: 6px;
      }

      /* Bottom subtle recipe bar (inside safe zone above caption) */
      .tpl-a .footer-note {
        position: absolute;
        left: 44px;
        right: 44px;
        top: 1618px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #847E73;
        font-size: 17px;
        font-weight: 600;
        letter-spacing: 0.04em;
      }
      .tpl-a .footer-note strong {
        color: #D4B26C;
        font-weight: 700;
      }
    `;
  }

  async function mount() {
    const titleHtml = renderHighlightedTitle(spec.title, spec.highlight, 'title-accent');
    const lockHtml = globalLocks.map((l) => `<span class="lock-tag">${escapeHtml(l)}</span>`).join('');

    const isScrollMode = promptMode === 'scroll' && Array.isArray(promptBlocks) && promptBlocks.length > 0;

    const promptInnerHtml = isScrollMode
      ? promptBlocks
          .map(
            (b, idx) => `
        <article class="scroll-block" data-block="${idx}">
          ${
            b.heading
              ? `<div class="scroll-block-head"><span>${escapeHtml(b.heading)}</span><span class="sep">|</span>${
                  b.sub ? `<span class="sub-tag">${escapeHtml(b.sub)}</span>` : ''
                }</div>`
              : ''
          }
          <div class="scroll-block-body">${renderPromptBody(b.text, b.keywords || [])}</div>
        </article>
      `,
          )
          .join('')
      : segments
          .map(
            (s, idx) => `
      <div class="seg-item" data-seg="${idx}">
        <div class="seg-bar"><div class="seg-bar-fill"></div></div>
        <div class="seg-meta">
          <span class="seg-time">${escapeHtml(formatRange(s.start, s.end))}</span>
          <span class="seg-badge">${escapeHtml(s.tag || `段 ${idx + 1}`)}</span>
        </div>
        <div class="seg-body">${renderPromptBody(s.text, s.keywords)}</div>
      </div>
    `,
          )
          .join('');

    const inputsHtml = inputs
      .map(
        (inp) => `
      <div class="ref-tile" style="background:${escapeHtml(inp.bg || '#1C1E24')};">
        <img src="${escapeHtml(inp.src)}" style="object-fit:${inp.fit || 'cover'}; object-position:${inp.focus || '50% 50%'};" />
        <div class="ref-chip">${escapeHtml(inp.badge)} ${escapeHtml(isMs ? inp.labelMs || inp.labelEn : isEn ? inp.labelEn : inp.labelZh)}</div>
      </div>
    `,
      )
      .join('');

    const railHtml = segments
      .map((s, idx) => {
        const weight = Math.max(0.5, (s.end || 0) - (s.start || 0));
        return `<div class="seg-rail-slot" data-rail="${idx}" style="flex:${weight};"><div class="seg-rail-fill"></div></div>`;
      })
      .join('');

    stage.innerHTML = `
      <style>${buildStyles()}</style>
      <div class="tpl-a">
        <div class="bg-glow-top"></div>
        <div class="bg-glow-bottom"></div>
        <div class="bg-grid"></div>

        <header class="header" data-audit="header">
          <div class="eyebrow-pill"><span class="eyebrow-dot"></span><span>${escapeHtml(spec.badge || 'AI VIDEO RECIPE')}</span></div>
          <h1 class="main-title" data-audit="title" data-audit-overflow="check">${titleHtml}</h1>
          <p class="subtitle" data-audit="subtitle">${escapeHtml(spec.subtitle || '')}</p>
        </header>

        <main class="bento" data-audit="bento">
          <div class="col-left">
            <section class="card card-prompt" data-audit="card-prompt">
              <div class="card-head">
                <div class="card-head-left">
                  <span class="step-num">1</span>
                  <span class="card-title-en">Prompt</span>
                  <span class="card-title-zh">${escapeHtml(ui.promptSub)}</span>
                </div>
                <span class="sync-chip" id="a-sync-chip">00–03s</span>
              </div>
              ${!isScrollMode && lockHtml ? `<div class="lock-strip">${lockHtml}</div>` : ''}
              <div class="prompt-viewport" id="a-prompt-vp">
                <div class="prompt-fade-top"></div>
                <div class="prompt-track ${isScrollMode ? 'mode-scroll' : ''}" id="a-prompt-track">${promptInnerHtml}</div>
                <div class="prompt-fade-bottom"></div>
                ${isScrollMode ? `<div class="scroll-rail"><div class="scroll-thumb" id="a-scroll-thumb"></div></div>` : ''}
              </div>
            </section>

            <div class="plus-row">
              <div class="plus-badge" id="a-plus">+</div>
            </div>

            <section class="card card-inputs" data-audit="card-inputs">
              <div class="card-head">
                <div class="card-head-left">
                  <span class="step-num">2</span>
                  <span class="card-title-en">Inputs</span>
                  <span class="card-title-zh">${escapeHtml(typeof ui.inputsSub === 'function' ? ui.inputsSub(inputs.length) : ui.inputsSub)}</span>
                </div>
                <span class="card-title-zh" style="font-size:14px;color:#8D867A;">${inputs.map((i) => i.labelEn).join(' + ')}</span>
              </div>
              <div class="inputs-grid count-${Math.min(3, Math.max(1, inputs.length))}">
                ${inputsHtml}
              </div>
            </section>
          </div>

          <section class="card card-video" data-audit="card-video">
            <div class="card-head">
              <div class="card-head-left">
                <span class="step-num">3</span>
                <span class="card-title-en">The Video</span>
                <span class="card-title-zh">${escapeHtml(ui.videoSub)}</span>
              </div>
              <span class="card-title-zh" style="font-size:15px;color:#E5BF72;">${escapeHtml(spec.modelLabel || ui.modelDefault)}</span>
            </div>
            <div class="video-stage">
              <canvas class="video-canvas" id="a-video-canvas" width="540" height="1028"></canvas>
              <div class="live-look-pill" id="a-look-pill">
                <span class="live-dot"></span>
                <span id="a-look-text">${escapeHtml(segments[0]?.tag || '')}</span>
              </div>
            </div>
            <div class="player-footer">
              <div class="seg-rail">${railHtml}</div>
              <div class="player-meta-row">
                <div class="player-time-group">
                  <span class="play-tri"></span>
                  <span class="timecode" id="a-timecode">0:00 <span>/ ${formatTime(duration)}</span></span>
                </div>
                <div class="eq-bars" id="a-eq">
                  <div class="eq-bar"></div>
                  <div class="eq-bar"></div>
                  <div class="eq-bar"></div>
                  <div class="eq-bar"></div>
                  <div class="eq-bar"></div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer class="footer-note" data-audit="footer">
          <span><strong>${escapeHtml(ui.footerLeftLead)}</strong> · ${escapeHtml(ui.footerLeftBody)}</span>
          <span>${escapeHtml(spec.footerRight || ui.footerRightDefault)}</span>
        </footer>
      </div>
    `;

    // Cache DOM refs & measure prompt segment positions once after font layout
    els = {
      header: stage.querySelector('.header'),
      cardPrompt: stage.querySelector('.card-prompt'),
      cardInputs: stage.querySelector('.card-inputs'),
      cardVideo: stage.querySelector('.card-video'),
      plus: stage.querySelector('#a-plus'),
      footer: stage.querySelector('.footer-note'),
      glowTop: stage.querySelector('.bg-glow-top'),
      syncChip: stage.querySelector('#a-sync-chip'),
      lookPill: stage.querySelector('#a-look-pill'),
      lookText: stage.querySelector('#a-look-text'),
      timecode: stage.querySelector('#a-timecode'),
      videoCanvas: stage.querySelector('#a-video-canvas'),
      promptVp: stage.querySelector('#a-prompt-vp'),
      promptTrack: stage.querySelector('#a-prompt-track'),
      scrollRail: stage.querySelector('.scroll-rail'),
      scrollThumb: stage.querySelector('#a-scroll-thumb'),
      segItems: [...stage.querySelectorAll('.seg-item')],
      railSlots: [...stage.querySelectorAll('.seg-rail-slot')],
      eqBars: [...stage.querySelectorAll('.eq-bar')],
    };

    viewportHeight = els.promptVp.clientHeight;
    trackTotalHeight = els.promptTrack.scrollHeight;
    segTops = els.segItems.map((el) => el.offsetTop);
    segHeights = els.segItems.map((el) => el.offsetHeight);
  }

  function render(t) {
    const isScrollMode = promptMode === 'scroll' && Array.isArray(promptBlocks) && promptBlocks.length > 0;

    // 1. Frame 0 stays 100% readable as a sharp thumbnail/cover (no black fade-in!),
    // with a crisp subtle gold underline sweep and gentle ambient light drift.
    if (isScrollMode) {
      const uLine = MO.quintOut(seg(t, 0.0, 0.55));
      els.header.style.opacity = '1';
      els.header.style.transform = 'none';
      els.header.style.setProperty('--underline-scale', lerp(0.82, 1, uLine).toFixed(4));
      els.cardInputs.style.opacity = '1';
      els.cardInputs.style.transform = 'none';
      els.plus.style.opacity = '1';
      els.plus.style.transform = 'none';
      els.cardPrompt.style.opacity = '1';
      els.cardPrompt.style.transform = 'none';
      els.cardVideo.style.opacity = '1';
      els.cardVideo.style.transform = 'none';
      els.footer.style.opacity = '1';
    } else {
      const uHead = MO.expoOut(seg(t, 0.0, 0.42));
      const uLine = MO.quintOut(seg(t, 0.16, 0.42));
      const uInputs = MO.expoOut(seg(t, 0.12, 0.50));
      const uPlus = MO.backOut(seg(t, 0.30, 0.34), 1.4);
      const uPrompt = MO.expoOut(seg(t, 0.22, 0.52));
      const uVideo = MO.expoOut(seg(t, 0.28, 0.55));
      const uFoot = MO.cubicOut(seg(t, 0.48, 0.42));

      els.header.style.opacity = String(uHead);
      els.header.style.transform = `translateY(${lerp(-18, 0, uHead).toFixed(2)}px)`;
      els.header.style.setProperty('--underline-scale', uLine.toFixed(4));

      els.cardInputs.style.opacity = String(uInputs);
      els.cardInputs.style.transform = `translateY(${lerp(26, 0, uInputs).toFixed(2)}px)`;

      els.plus.style.opacity = String(clamp(seg(t, 0.28, 0.2)));
      els.plus.style.transform = `scale(${lerp(0.4, 1, uPlus).toFixed(3)})`;

      els.cardPrompt.style.opacity = String(uPrompt);
      els.cardPrompt.style.transform = `translateY(${lerp(24, 0, uPrompt).toFixed(2)}px)`;

      els.cardVideo.style.opacity = String(uVideo);
      els.cardVideo.style.transform = `translateY(${lerp(30, 0, uVideo).toFixed(2)}px)`;

      els.footer.style.opacity = String(uFoot);
    }

    // Subtle slow ambient light drift
    const driftX = Math.sin(t * 0.45) * 32;
    els.glowTop.style.transform = `translateX(${driftX.toFixed(1)}px)`;

    // 2. Draw deterministic video frame
    framePlayer.drawToCanvas(els.videoCanvas, { fit: 'cover', focusX: 0.5, focusY: 0.48 });

    // 3. Synchronized Prompt timeline + either continuous smooth scroll or segmented card focus
    const activeIdx = getActiveSegmentIndex(segments, t);
    const activeSeg = segments[activeIdx];
    const segProg = getSegmentLocalProgress(activeSeg, t);

    if (activeSeg) {
      els.syncChip.textContent = formatRange(activeSeg.start, activeSeg.end);
      els.lookText.textContent = activeSeg.tag || activeSeg.title || '';
      const pillPop = MO.backOut(seg(t, activeSeg.start, 0.26), 1.12);
      els.lookPill.style.transform = `scale(${lerp(0.95, 1, pillPop).toFixed(3)})`;
    }

    if (isScrollMode) {
      // Smooth, continuous teleprompter scroll from first block to last block across the full video
      const maxScroll = Math.max(0, trackTotalHeight - viewportHeight);
      const holdStart = Number(spec.scrollHoldStart ?? 0.25);
      const holdEnd = Number(spec.scrollHoldEnd ?? 0.35);
      const scrollSpan = Math.max(0.5, duration - holdStart - holdEnd);
      const rawU = clamp((t - holdStart) / scrollSpan, 0, 1);
      // Gentle S-curve only on first/last 5% so mid-scroll is buttery constant velocity
      const edge = 0.05;
      let uScroll = rawU;
      if (rawU < edge) {
        const k = rawU / edge;
        uScroll = edge * (0.5 * k * k);
      } else if (rawU > 1 - edge) {
        const k = (1 - rawU) / edge;
        uScroll = 1 - edge * (0.5 * k * k);
      } else {
        // Re-normalize middle linear ramp for exact C1 continuity
        const midStart = 0.5 * edge;
        const midEnd = 1 - 0.5 * edge;
        uScroll = lerp(midStart, midEnd, (rawU - edge) / (1 - 2 * edge));
      }
      const scrollY = maxScroll * uScroll;
      els.promptTrack.style.transform = `translateY(${(-scrollY).toFixed(2)}px)`;

      if (els.scrollRail && els.scrollThumb) {
        const railH = els.scrollRail.clientHeight || 680;
        const thumbH = Math.max(54, Math.min(180, (viewportHeight / Math.max(viewportHeight, trackTotalHeight)) * railH));
        els.scrollThumb.style.height = `${thumbH.toFixed(1)}px`;
        els.scrollThumb.style.transform = `translateY(${((railH - thumbH) * uScroll).toFixed(2)}px)`;
      }
    } else {
      // Smooth camera scroll position for card mode
      let targetY = 0;
      if (activeIdx >= 0 && segTops.length > activeIdx) {
        const desiredCenter = segTops[activeIdx] + segHeights[activeIdx] * 0.46;
        const maxScroll = Math.max(0, trackTotalHeight - viewportHeight);
        const currTarget = clamp(desiredCenter - viewportHeight * 0.42, 0, maxScroll);

        if (activeIdx > 0) {
          const prevCenter = segTops[activeIdx - 1] + segHeights[activeIdx - 1] * 0.46;
          const prevTarget = clamp(prevCenter - viewportHeight * 0.42, 0, maxScroll);
          const transU = MO.sineInOut(seg(t, activeSeg.start, 0.42));
          targetY = lerp(prevTarget, currTarget, transU);
        } else {
          targetY = currTarget;
        }
      }
      els.promptTrack.style.transform = `translateY(${(-targetY).toFixed(2)}px)`;

      els.segItems.forEach((item, idx) => {
        const isAct = idx === activeIdx;
        const isDone = idx < activeIdx;
        item.classList.toggle('is-active', isAct);
        item.classList.toggle('is-done', isDone);

        const barFill = item.querySelector('.seg-bar-fill');
        const pct = isDone ? 100 : isAct ? clamp(segProg * 100, 0, 100) : 0;
        barFill.style.height = `${pct.toFixed(1)}%`;

        const kws = item.querySelectorAll('.kw');
        kws.forEach((kw, kIdx) => {
          const threshold = kws.length <= 1 ? 0.08 : (kIdx / kws.length) * 0.65;
          kw.classList.toggle('lit', isAct && segProg >= threshold);
        });
      });
    }

    // 4. Segmented bottom rail + timecode + gentle beat equalizer
    els.railSlots.forEach((slot, idx) => {
      const s = segments[idx];
      const fill = slot.querySelector('.seg-rail-fill');
      const p = clamp((t - s.start) / Math.max(0.01, s.end - s.start), 0, 1);
      fill.style.width = `${(p * 100).toFixed(2)}%`;
    });

    els.timecode.innerHTML = `${formatTime(t)} <span>/ ${formatTime(duration)}</span>`;

    const pulse = MO.beatPulse(t, bpm, 0.15);
    const barMultipliers = [0.55, 0.95, 0.72, 1.0, 0.64];
    els.eqBars.forEach((bar, i) => {
      const wave = 0.32 + 0.68 * Math.abs(Math.sin(t * 7.5 + i * 1.35)) * (0.45 + 0.55 * pulse);
      const h = 4 + wave * 15 * barMultipliers[i];
      bar.style.height = `${h.toFixed(1)}px`;
    });
  }

  return { mount, render };
}

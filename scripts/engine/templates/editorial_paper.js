// Direction B: 暖纸时尚杂志工作台 (editorial_paper)
// Warm editorial paper aesthetic (zero dark/AI-slop look), huge high-legibility bottom
// teleprompter prompt strip with animated terracotta highlighter sweep, large hero video
// on top-left + tilted Polaroid/photo-print reference cards on top-right.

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

export function createEditorialPaperTemplate(stage, spec, framePlayer) {
  const duration = Number(spec.duration || 13);
  const segments = spec.segments || [];
  const inputs = normalizeInputs(spec);
  const globalLocks = spec.globalLocks || [];

  let els = {};
  let lastRenderedSeg = -1;

  function buildStyles() {
    return `
      .tpl-b {
        width: 100%;
        height: 100%;
        position: relative;
        background: #F3EDE2;
        color: #1B1A17;
        overflow: hidden;
        font-family: 'StudioSans', 'StudioCN', sans-serif;
      }
      /* Subtle editorial paper texture dots & soft sunlit vignette */
      .tpl-b .paper-grain {
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(rgba(62, 48, 32, 0.045) 1px, transparent 1px),
          radial-gradient(circle at 86% 12%, rgba(255, 252, 244, 0.72) 0%, transparent 48%);
        background-size: 16px 16px, 100% 100%;
        pointer-events: none;
      }

      /* Editorial Masthead: y 98..248 */
      .tpl-b .masthead {
        position: absolute;
        left: 48px;
        right: 48px;
        top: 98px;
      }
      .tpl-b .mast-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        border-bottom: 1.5px solid #1B1A17;
        font-family: 'StudioMono', 'StudioCN', sans-serif;
        font-size: 17px;
        font-weight: 700;
        letter-spacing: 0.10em;
        color: #5C554B;
        text-transform: uppercase;
      }
      .tpl-b .mast-issue {
        color: #C4552D;
      }
      .tpl-b .mast-title-row {
        margin-top: 14px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .tpl-b .main-title {
        font-family: 'StudioSerifCN', 'StudioCN', serif;
        font-size: 51px;
        font-weight: 900;
        line-height: 1.30;
        color: #181714;
        letter-spacing: -0.01em;
      }
      .tpl-b .title-accent {
        color: #1C3554;
        position: relative;
        display: inline-block;
      }
      .tpl-b .title-accent::after {
        content: '';
        position: absolute;
        left: 0; right: 0; bottom: 2px;
        height: 12px;
        background: rgba(196, 85, 45, 0.22);
        z-index: -1;
        transform-origin: left center;
        transform: scaleX(var(--hl-scale, 1));
      }
      .tpl-b .subtitle {
        font-size: 22px;
        color: #655E54;
        font-weight: 500;
      }

      /* Upper Hero Stage: y 276..1182 (906px tall) */
      .tpl-b .hero-row {
        position: absolute;
        left: 48px;
        right: 48px;
        top: 276px;
        height: 906px;
        display: grid;
        grid-template-columns: 506px 1fr;
        gap: 26px;
      }

      /* Left Large Hero Video Frame (flex column so player bar never covers shoes) */
      .tpl-b .video-frame {
        position: relative;
        height: 100%;
        border-radius: 22px;
        overflow: hidden;
        background: #181714;
        box-shadow: 0 22px 46px rgba(27, 26, 23, 0.18), 0 0 0 1px rgba(27, 26, 23, 0.08);
        display: flex;
        flex-direction: column;
      }
      .tpl-b .video-canvas-wrap {
        flex: 1;
        min-height: 0;
        position: relative;
        overflow: hidden;
      }
      .tpl-b .video-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tpl-b .video-top-tag {
        position: absolute;
        left: 16px;
        top: 16px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: rgba(251, 248, 242, 0.94);
        color: #181714;
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 16px;
        font-weight: 800;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
      }
      .tpl-b .rec-dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #C4552D;
      }
      .tpl-b .video-bottom-bar {
        height: 50px;
        background: #181714;
        padding: 0 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        color: #FBF8F2;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      .tpl-b .mini-rail {
        flex: 1;
        display: flex;
        gap: 5px;
        height: 6px;
      }
      .tpl-b .mini-slot {
        background: rgba(255, 255, 255, 0.25);
        border-radius: 999px;
        overflow: hidden;
      }
      .tpl-b .mini-fill {
        height: 100%;
        width: 0%;
        background: #F4C57A;
      }
      .tpl-b .mini-time {
        font-family: 'StudioMono', sans-serif;
        font-size: 17px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      /* Right Editorial Polaroid Reference Stack */
      .tpl-b .refs-col {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        padding: 4px 4px 4px 0;
      }
      .tpl-b .refs-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(27, 26, 23, 0.16);
      }
      .tpl-b .refs-header-title {
        font-family: 'StudioSerifEN', serif;
        font-style: italic;
        font-size: 26px;
        font-weight: 700;
        color: #1C3554;
      }
      .tpl-b .refs-header-count {
        font-size: 15px;
        font-weight: 700;
        color: #7A7266;
      }
      .tpl-b .polaroid-stack {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 20px;
        padding: 14px 0;
      }
      .tpl-b .polaroid {
        position: relative;
        background: #FBF8F2;
        padding: 12px 12px 14px;
        border-radius: 10px;
        box-shadow: 0 14px 30px rgba(27, 26, 23, 0.12), 0 0 0 1px rgba(27, 26, 23, 0.08);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .tpl-b .polaroid.count-2 { height: 374px; }
      .tpl-b .polaroid.count-1 { height: 640px; }
      .tpl-b .polaroid.count-3 { height: 244px; }

      .tpl-b .tape {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%) rotate(-2deg);
        width: 82px;
        height: 22px;
        background: rgba(235, 224, 198, 0.85);
        border: 1px solid rgba(150, 134, 108, 0.25);
        box-shadow: 0 2px 4px rgba(0,0,0,0.06);
      }
      .tpl-b .polaroid-img-wrap {
        flex: 1;
        min-height: 0;
        border-radius: 6px;
        overflow: hidden;
        border: 1px solid rgba(27, 26, 23, 0.07);
      }
      .tpl-b .polaroid-img-wrap img {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tpl-b .polaroid-cap {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 15px;
        font-weight: 700;
        color: #1B1A17;
      }
      .tpl-b .polaroid-cap span:first-child {
        font-family: 'StudioMono', sans-serif;
        color: #C4552D;
        letter-spacing: 0.04em;
      }
      .tpl-b .refs-formula {
        background: #1C3554;
        color: #FBF8F2;
        border-radius: 12px;
        padding: 11px 14px;
        font-size: 16px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tpl-b .refs-formula em {
        font-style: normal;
        color: #F4C57A;
      }

      /* Lower Full-Width Large-Font Prompt Teleprompter Card: y 1206..1646 (440px tall) */
      .tpl-b .prompt-deck {
        position: absolute;
        left: 48px;
        right: 48px;
        top: 1206px;
        height: 440px;
        background: #FBF8F2;
        border: 1.5px solid rgba(27, 26, 23, 0.14);
        border-radius: 24px;
        box-shadow: 0 18px 42px rgba(27, 26, 23, 0.09);
        padding: 20px 26px 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      /* 4-Stage Horizontal Timeline Tabs */
      .tpl-b .stage-tabs {
        display: flex;
        gap: 10px;
        width: 100%;
      }
      .tpl-b .stage-tab {
        flex: 1;
        padding: 10px 12px 12px;
        border-radius: 14px;
        background: #F1EAE0;
        border: 1px solid rgba(27, 26, 23, 0.08);
        position: relative;
        overflow: hidden;
        color: #6B6459;
      }
      .tpl-b .stage-tab.is-active {
        background: #1C3554;
        color: #FBF8F2;
        border-color: #1C3554;
        box-shadow: 0 8px 18px rgba(28, 53, 84, 0.24);
      }
      .tpl-b .stage-tab-time {
        font-family: 'StudioMono', sans-serif;
        font-size: 14.5px;
        font-weight: 700;
        opacity: 0.85;
      }
      .tpl-b .stage-tab-name {
        margin-top: 2px;
        font-size: 17px;
        font-weight: 800;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tpl-b .stage-tab-bar {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        height: 4px;
        background: rgba(255, 255, 255, 0.16);
      }
      .tpl-b .stage-tab-fill {
        height: 100%;
        width: 0%;
        background: #E77C52;
      }

      /* Big readable active prompt paragraph */
      .tpl-b .active-prompt-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 12px 4px;
      }
      .tpl-b .active-kicker {
        font-size: 16px;
        font-weight: 800;
        color: #C4552D;
        letter-spacing: 0.06em;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .tpl-b .active-kicker::after {
        content: '';
        flex: 1;
        height: 1px;
        background: rgba(196, 85, 45, 0.25);
      }
      .tpl-b .active-text {
        font-size: 29px;
        line-height: 1.48;
        font-weight: 700;
        color: #1A1916;
      }
      .tpl-b .active-text .kw {
        background: transparent;
        color: inherit;
        padding: 1px 4px;
        border-radius: 5px;
      }
      .tpl-b .active-text .kw.lit {
        background: rgba(196, 85, 45, 0.18);
        color: #9A3310;
        box-shadow: inset 0 -3px 0 #C4552D;
      }

      /* Pinned stability locks */
      .tpl-b .locks-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 12px;
        border-top: 1px dashed rgba(27, 26, 23, 0.18);
      }
      .tpl-b .locks-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .tpl-b .lock-chip {
        font-size: 15px;
        font-weight: 700;
        color: #1C3554;
        background: rgba(28, 53, 84, 0.08);
        border: 1px solid rgba(28, 53, 84, 0.18);
        padding: 4px 11px;
        border-radius: 999px;
      }
      .tpl-b .locks-note {
        font-size: 15px;
        font-weight: 700;
        color: #847B6F;
      }
    `;
  }

  async function mount() {
    const titleHtml = renderHighlightedTitle(spec.title, spec.highlight, 'title-accent');
    const countCls = `count-${Math.min(3, Math.max(1, inputs.length))}`;
    const tilts = [-1.6, 1.3, -1.0];

    const polaroidsHtml = inputs
      .map(
        (inp, idx) => `
      <div class="polaroid ${countCls}" data-polaroid="${idx}" data-tilt="${tilts[idx % tilts.length]}">
        <div class="tape"></div>
        <div class="polaroid-img-wrap" style="background:${escapeHtml(inp.bg || '#FFFFFF')};">
          <img src="${escapeHtml(inp.src)}" style="object-fit:${inp.fit || 'cover'}; object-position:${inp.focus || '50% 50%'};" />
        </div>
        <div class="polaroid-cap">
          <span>FIG.${escapeHtml(inp.badge)} · ${escapeHtml(inp.labelEn)}</span>
          <span>${escapeHtml(inp.labelZh)}</span>
        </div>
      </div>
    `,
      )
      .join('');

    const miniRailHtml = segments
      .map((s, idx) => {
        const w = Math.max(0.5, (s.end || 0) - (s.start || 0));
        return `<div class="mini-slot" data-mrail="${idx}" style="flex:${w};"><div class="mini-fill"></div></div>`;
      })
      .join('');

    const tabsHtml = segments
      .map(
        (s, idx) => `
      <div class="stage-tab" data-tab="${idx}">
        <div class="stage-tab-time">${escapeHtml(formatRange(s.start, s.end))}</div>
        <div class="stage-tab-name">${escapeHtml(s.tag || `段 ${idx + 1}`)}</div>
        <div class="stage-tab-bar"><div class="stage-tab-fill"></div></div>
      </div>
    `,
      )
      .join('');

    const locksHtml = globalLocks.map((l) => `<span class="lock-chip">${escapeHtml(l)}</span>`).join('');

    stage.innerHTML = `
      <style>${buildStyles()}</style>
      <div class="tpl-b">
        <div class="paper-grain"></div>

        <header class="masthead" data-audit="masthead">
          <div class="mast-top">
            <span>${escapeHtml(spec.badge || 'LOOKBOOK AI RECIPE')}</span>
            <span class="mast-issue">${formatTime(duration)} · 9:16 EDITORIAL</span>
          </div>
          <div class="mast-title-row">
            <h1 class="main-title" data-audit="title" data-audit-overflow="check">${titleHtml}</h1>
            <p class="subtitle" data-audit="subtitle">${escapeHtml(spec.subtitle || '')}</p>
          </div>
        </header>

        <section class="hero-row" data-audit="hero-row">
          <div class="video-frame" id="b-video-frame" data-audit="video-frame">
            <div class="video-canvas-wrap">
              <canvas class="video-canvas" id="b-video-canvas" width="506" height="856"></canvas>
              <div class="video-top-tag" id="b-live-tag">
                <span class="rec-dot"></span>
                <span id="b-live-label">三套快闪预览</span>
              </div>
            </div>
            <div class="video-bottom-bar">
              <div class="mini-rail">${miniRailHtml}</div>
              <span class="mini-time" id="b-mini-time">0:00 / ${formatTime(duration)}</span>
            </div>
          </div>

          <aside class="refs-col" data-audit="refs-col">
            <div class="refs-header">
              <span class="refs-header-title">References</span>
              <span class="refs-header-count">${inputs.length} INPUTS</span>
            </div>
            <div class="polaroid-stack">
              ${polaroidsHtml}
            </div>
            <div class="refs-formula">
              <span>${inputs.map((i) => i.labelZh).join(' + ')}</span>
              <em>→ ${segments.length} 段成片</em>
            </div>
          </aside>
        </section>

        <section class="prompt-deck" id="b-prompt-deck" data-audit="prompt-deck">
          <div class="stage-tabs">${tabsHtml}</div>
          <div class="active-prompt-wrap">
            <div class="active-kicker" id="b-kicker">CURRENT PROMPT · 00s–03s</div>
            <div class="active-text" id="b-active-text" data-audit="active-text" data-audit-overflow="check"></div>
          </div>
          <div class="locks-footer">
            <div class="locks-list">${locksHtml}</div>
            <span class="locks-note">${escapeHtml(spec.footerRight || '完整提示词见评论区')}</span>
          </div>
        </section>
      </div>
    `;

    els = {
      masthead: stage.querySelector('.masthead'),
      videoFrame: stage.querySelector('#b-video-frame'),
      videoCanvas: stage.querySelector('#b-video-canvas'),
      liveLabel: stage.querySelector('#b-live-label'),
      miniTime: stage.querySelector('#b-mini-time'),
      miniSlots: [...stage.querySelectorAll('.mini-slot')],
      polaroids: [...stage.querySelectorAll('.polaroid')],
      promptDeck: stage.querySelector('#b-prompt-deck'),
      tabs: [...stage.querySelectorAll('.stage-tab')],
      kicker: stage.querySelector('#b-kicker'),
      activeText: stage.querySelector('#b-active-text'),
      refsFormula: stage.querySelector('.refs-formula'),
    };
    lastRenderedSeg = -1;
  }

  function render(t) {
    // 1. Editorial entrance: Masthead drops cleanly, video frame settles, Polaroid cards stick onto paper with gentle tilt
    const uMast = MO.expoOut(seg(t, 0.0, 0.42));
    const uHl = MO.quintOut(seg(t, 0.22, 0.45));
    const uVid = MO.longTail(seg(t, 0.0, 0.55));
    const uDeck = MO.expoOut(seg(t, 0.28, 0.50));

    els.masthead.style.opacity = String(uMast);
    els.masthead.style.transform = `translateY(${lerp(-16, 0, uMast).toFixed(2)}px)`;
    els.masthead.style.setProperty('--hl-scale', uHl.toFixed(4));

    els.videoFrame.style.opacity = String(clamp(seg(t, 0, 0.22)));
    els.videoFrame.style.transform = `scale(${lerp(1.045, 1, uVid).toFixed(4)})`;

    els.polaroids.forEach((card, i) => {
      const tilt = Number(card.getAttribute('data-tilt') || 0);
      const uCard = MO.expoOut(seg(t, 0.16 + i * 0.16, 0.48));
      const tx = lerp(54, 0, uCard);
      const rot = lerp(tilt * 2.5, tilt, uCard);
      card.style.opacity = String(uCard);
      card.style.transform = `translateX(${tx.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
    });

    const uForm = MO.cubicOut(seg(t, 0.44, 0.36));
    els.refsFormula.style.opacity = String(uForm);
    els.refsFormula.style.transform = `translateY(${lerp(12, 0, uForm).toFixed(2)}px)`;

    els.promptDeck.style.opacity = String(uDeck);
    els.promptDeck.style.transform = `translateY(${lerp(28, 0, uDeck).toFixed(2)}px)`;

    // 2. Draw crisp video frame (focusY 0.62 keeps both head and shoes comfortably inside frame)
    framePlayer.drawToCanvas(els.videoCanvas, { fit: 'cover', focusX: 0.5, focusY: 0.62 });

    // 3. Synchronized active prompt card & terracotta highlighter sweep
    const activeIdx = getActiveSegmentIndex(segments, t);
    const activeSeg = segments[activeIdx];
    const segProg = getSegmentLocalProgress(activeSeg, t);

    if (activeSeg) {
      els.liveLabel.textContent = activeSeg.tag || '';
      els.kicker.textContent = `当前生效词段 · ${formatRange(activeSeg.start, activeSeg.end)} · ${activeSeg.tag || ''}`;

      if (lastRenderedSeg !== activeIdx) {
        els.activeText.innerHTML = renderPromptBody(activeSeg.text, activeSeg.keywords);
        lastRenderedSeg = activeIdx;
      }

      // Fresh slide-in when switching segment
      const segEnter = MO.expoOut(seg(t, activeSeg.start, 0.30));
      els.activeText.style.opacity = String(clamp(segEnter * 1.15));
      els.activeText.style.transform = `translateY(${lerp(12, 0, segEnter).toFixed(2)}px)`;

      // Staggered keyword marker highlight inside the active paragraph
      const kws = els.activeText.querySelectorAll('.kw');
      kws.forEach((kw, kIdx) => {
        const threshold = kws.length <= 1 ? 0.10 : (kIdx / kws.length) * 0.62;
        kw.classList.toggle('lit', segProg >= threshold);
      });
    }

    // 4. Update 4-stage timeline tabs & mini video rail
    els.tabs.forEach((tab, idx) => {
      const s = segments[idx];
      const isAct = idx === activeIdx;
      tab.classList.toggle('is-active', isAct);
      const fill = tab.querySelector('.stage-tab-fill');
      const p = clamp((t - s.start) / Math.max(0.01, s.end - s.start), 0, 1);
      fill.style.width = `${(p * 100).toFixed(2)}%`;
    });

    els.miniSlots.forEach((slot, idx) => {
      const s = segments[idx];
      const fill = slot.querySelector('.mini-fill');
      const p = clamp((t - s.start) / Math.max(0.01, s.end - s.start), 0, 1);
      fill.style.width = `${(p * 100).toFixed(2)}%`;
    });
    els.miniTime.textContent = `${formatTime(t)} / ${formatTime(duration)}`;
  }

  return { mount, render };
}

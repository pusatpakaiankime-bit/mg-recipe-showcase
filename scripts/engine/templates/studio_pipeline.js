// Direction C: 深海蓝图工作流教程面板 (studio_pipeline)
// Flat solid deep navy palette (no blue-purple gradients!), tutorial-first top-to-bottom
// workflow strip [Product + Model (+ BG) -> AI], large left output monitor, right live
// shot inspector + real-time AI stability constraint checklist.

import {
  MO,
  clamp,
  lerp,
  seg,
  formatTime,
  formatTimeExact,
  formatRange,
  getActiveSegmentIndex,
  getSegmentLocalProgress,
  normalizeInputs,
} from '/core/motion.js';
import { escapeHtml, renderHighlightedTitle, renderPromptBody } from '/core/text.js';

export function createStudioPipelineTemplate(stage, spec, framePlayer) {
  const duration = Number(spec.duration || 13);
  const segments = spec.segments || [];
  const inputs = normalizeInputs(spec);
  const constraints = spec.constraints || [
    { id: 'c1', label: '商品结构锁定', desc: '深海军蓝灯芯绒直筒 + 抽绳不形变' },
    { id: 'c2', label: '人物一致性', desc: '保留模特脸型、头巾包发与黑框眼镜' },
    { id: 'c3', label: '固定平视机位', desc: '1.15m 单机位防漂移，仅硬切近景' },
    { id: 'c4', label: '动作切镜规范', desc: '硬切换装，无转圈渐变、无露袜穿模' },
  ];

  let els = {};
  let lastRenderedSeg = -1;

  function buildStyles() {
    return `
      .tpl-c {
        width: 100%;
        height: 100%;
        position: relative;
        background: #0D1B2A;
        color: #EEF3F6;
        overflow: hidden;
        font-family: 'StudioSans', 'StudioCN', sans-serif;
      }
      /* Crisp flat architectural blueprint grid (no AI purple glow) */
      .tpl-c .blueprint-grid {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(rgba(92, 200, 224, 0.045) 1px, transparent 1px),
          linear-gradient(90deg, rgba(92, 200, 224, 0.045) 1px, transparent 1px);
        background-size: 48px 48px;
        pointer-events: none;
      }

      /* Top Header: y 104..242 */
      .tpl-c .header {
        position: absolute;
        left: 44px;
        right: 44px;
        top: 102px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .tpl-c .top-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tpl-c .badge-pill {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 5px 14px;
        border-radius: 8px;
        background: rgba(92, 200, 224, 0.12);
        border: 1px solid rgba(92, 200, 224, 0.36);
        color: #79D8EC;
        font-family: 'StudioMono', 'StudioCN', sans-serif;
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 0.08em;
      }
      .tpl-c .top-spec {
        font-family: 'StudioMono', sans-serif;
        font-size: 16px;
        color: #8CA3B5;
        font-weight: 700;
        letter-spacing: 0.05em;
      }
      .tpl-c .main-title {
        font-size: 49px;
        font-weight: 900;
        line-height: 1.15;
        color: #F4F8FB;
      }
      .tpl-c .title-accent {
        color: #F2A93B;
      }
      .tpl-c .subtitle {
        font-size: 21px;
        color: #97AEBF;
        font-weight: 500;
      }

      /* Pipeline Strip: y 264..496 (232px tall) */
      .tpl-c .pipeline-strip {
        position: absolute;
        left: 44px;
        right: 44px;
        top: 266px;
        height: 234px;
        background: #132539;
        border: 1px solid rgba(92, 200, 224, 0.24);
        border-radius: 20px;
        padding: 14px 18px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .tpl-c .pipe-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 15px;
        font-weight: 700;
        color: #7FD4E6;
        letter-spacing: 0.06em;
      }
      .tpl-c .pipe-nodes {
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .tpl-c .pipe-node {
        flex: 1;
        height: 100%;
        background: #0F1E30;
        border: 1px solid rgba(238, 243, 246, 0.14);
        border-radius: 14px;
        padding: 8px;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .tpl-c .pipe-thumb {
        width: 112px;
        height: 100%;
        border-radius: 10px;
        overflow: hidden;
        flex-shrink: 0;
        border: 1px solid rgba(255, 255, 255, 0.10);
      }
      .tpl-c .pipe-thumb img {
        width: 100%;
        height: 100%;
        display: block;
      }
      .tpl-c .pipe-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .tpl-c .pipe-step {
        font-family: 'StudioMono', sans-serif;
        font-size: 14px;
        font-weight: 700;
        color: #5CC8E0;
        letter-spacing: 0.05em;
      }
      .tpl-c .pipe-label {
        font-size: 21px;
        font-weight: 800;
        color: #F4F8FB;
      }
      .tpl-c .pipe-sub {
        font-size: 14px;
        color: #8CA3B5;
        line-height: 1.3;
      }
      .tpl-c .pipe-arrow {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: rgba(242, 169, 59, 0.16);
        border: 1.5px solid rgba(242, 169, 59, 0.72);
        color: #F2A93B;
        font-size: 19px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .tpl-c .pipe-engine-node {
        width: 242px;
        flex: none;
        height: 100%;
        background: linear-gradient(135deg, rgba(242, 169, 59, 0.16) 0%, rgba(20, 38, 58, 0.96) 100%);
        border: 1.5px solid rgba(242, 169, 59, 0.56);
        border-radius: 14px;
        padding: 12px 15px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 5px;
      }
      .tpl-c .pipe-engine-node .pipe-step { color: #F2A93B; }
      .tpl-c .pipe-engine-node .pipe-label { font-size: 19px; white-space: nowrap; }

      /* Lower Main Body: y 522..1618 (1096px tall) */
      .tpl-c .main-split {
        position: absolute;
        left: 44px;
        right: 44px;
        top: 522px;
        height: 1096px;
        display: grid;
        grid-template-columns: 560px 1fr;
        gap: 18px;
      }

      /* Left Video Monitor */
      .tpl-c .monitor-card {
        background: #132539;
        border: 1px solid rgba(92, 200, 224, 0.24);
        border-radius: 22px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .tpl-c .monitor-screen {
        flex: 1;
        min-height: 0;
        position: relative;
        border-radius: 15px;
        overflow: hidden;
        background: #08111B;
      }
      .tpl-c .video-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      /* Subtle viewfinder corners */
      .tpl-c .vf-corner {
        position: absolute;
        width: 22px;
        height: 22px;
        border-color: rgba(242, 169, 59, 0.85);
        border-style: solid;
        pointer-events: none;
      }
      .tpl-c .vf-tl { left: 14px; top: 14px; border-width: 2.5px 0 0 2.5px; }
      .tpl-c .vf-tr { right: 14px; top: 14px; border-width: 2.5px 2.5px 0 0; }
      .tpl-c .vf-bl { left: 14px; bottom: 14px; border-width: 0 0 2.5px 2.5px; }
      .tpl-c .vf-br { right: 14px; bottom: 14px; border-width: 0 2.5px 2.5px 0; }

      .tpl-c .monitor-hud-top {
        position: absolute;
        left: 28px;
        right: 28px;
        top: 22px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        pointer-events: none;
      }
      .tpl-c .hud-tag {
        background: rgba(13, 27, 42, 0.82);
        border: 1px solid rgba(92, 200, 224, 0.5);
        color: #EEF3F6;
        padding: 5px 12px;
        border-radius: 7px;
        font-family: 'StudioMono', 'StudioCN', sans-serif;
        font-size: 15px;
        font-weight: 700;
      }
      .tpl-c .hud-tc {
        background: rgba(13, 27, 42, 0.82);
        border: 1px solid rgba(242, 169, 59, 0.55);
        color: #F2A93B;
        padding: 5px 12px;
        border-radius: 7px;
        font-family: 'StudioMono', sans-serif;
        font-size: 16px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }

      .tpl-c .monitor-timeline {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 2px 4px 4px;
      }
      .tpl-c .rail-row {
        display: flex;
        gap: 6px;
        height: 10px;
      }
      .tpl-c .rail-slot {
        background: rgba(238, 243, 246, 0.14);
        border-radius: 5px;
        overflow: hidden;
      }
      .tpl-c .rail-fill {
        height: 100%;
        width: 0%;
        background: #F2A93B;
      }
      .tpl-c .rail-labels {
        display: flex;
        justify-content: space-between;
        font-family: 'StudioMono', 'StudioCN', sans-serif;
        font-size: 14px;
        color: #8EA4B7;
      }
      .tpl-c .rail-labels .is-active {
        color: #F2A93B;
        font-weight: 800;
      }

      /* Right Live Shot & Constraint Inspector */
      .tpl-c .inspector-col {
        display: flex;
        flex-direction: column;
        gap: 16px;
        height: 100%;
      }
      .tpl-c .ins-card {
        background: #132539;
        border: 1px solid rgba(92, 200, 224, 0.24);
        border-radius: 20px;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
      }
      .tpl-c .ins-shot-card {
        flex: 0.92;
        justify-content: space-between;
        gap: 12px;
      }
      .tpl-c .ins-stage-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .tpl-c .ins-stage-num {
        font-family: 'StudioMono', sans-serif;
        font-size: 15px;
        font-weight: 800;
        color: #5CC8E0;
        letter-spacing: 0.08em;
      }
      .tpl-c .ins-stage-range {
        font-family: 'StudioMono', sans-serif;
        font-size: 16px;
        font-weight: 800;
        color: #0D1B2A;
        background: #F2A93B;
        padding: 3px 10px;
        border-radius: 7px;
      }
      .tpl-c .ins-stage-title {
        font-size: 26px;
        font-weight: 900;
        color: #FFFFFF;
      }
      .tpl-c .ins-prompt-box {
        flex: 1;
        background: #0D1B2A;
        border: 1px solid rgba(92, 200, 224, 0.18);
        border-radius: 14px;
        padding: 16px 16px;
        font-size: 22.5px;
        line-height: 1.60;
        color: #E3ECF2;
        font-weight: 500;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 12px;
      }
      .tpl-c .ins-prompt-box .kw {
        background: transparent;
        color: inherit;
        padding: 1px 4px;
        border-radius: 4px;
      }
      .tpl-c .ins-prompt-box .kw.lit {
        background: rgba(242, 169, 59, 0.24);
        color: #FFD584;
        font-weight: 700;
        box-shadow: inset 0 -2px 0 #F2A93B;
      }
      .tpl-c .ins-kw-row {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        padding-top: 10px;
        border-top: 1px dashed rgba(92, 200, 224, 0.20);
      }
      .tpl-c .ins-kw-chip {
        font-size: 13.5px;
        font-weight: 700;
        color: #7AD7EC;
        background: rgba(92, 200, 224, 0.10);
        border: 1px solid rgba(92, 200, 224, 0.28);
        padding: 3px 9px;
        border-radius: 6px;
      }
      .tpl-c .ins-kw-chip.is-lit {
        color: #0D1B2A;
        background: #F2A93B;
        border-color: #F2A93B;
      }

      /* Bottom Checklist Card */
      .tpl-c .ins-checks-card {
        flex: 1.08;
        gap: 12px;
        justify-content: space-between;
      }
      .tpl-c .checks-title {
        font-size: 16px;
        font-weight: 800;
        color: #5CC8E0;
        letter-spacing: 0.06em;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(92, 200, 224, 0.18);
      }
      .tpl-c .check-item {
        display: flex;
        align-items: flex-start;
        gap: 11px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(13, 27, 42, 0.62);
        border: 1px solid rgba(238, 243, 246, 0.08);
      }
      .tpl-c .check-item.is-lit {
        background: rgba(242, 169, 59, 0.13);
        border-color: rgba(242, 169, 59, 0.56);
      }
      .tpl-c .check-dot {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: rgba(92, 200, 224, 0.16);
        border: 1.5px solid #5CC8E0;
        color: #5CC8E0;
        font-size: 14px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        margin-top: 2px;
      }
      .tpl-c .check-item.is-lit .check-dot {
        background: #F2A93B;
        border-color: #F2A93B;
        color: #0D1B2A;
      }
      .tpl-c .check-label {
        font-size: 17px;
        font-weight: 800;
        color: #F4F8FB;
      }
      .tpl-c .check-desc {
        margin-top: 2px;
        font-size: 14.5px;
        color: #9BB0C2;
        line-height: 1.35;
      }
    `;
  }

  async function mount() {
    const titleHtml = renderHighlightedTitle(spec.title, spec.highlight, 'title-accent');

    const inputNodesHtml = inputs
      .map((inp, idx) => {
        const subText =
          inp.role === 'product'
            ? '多视图绑定 @图1'
            : inp.role === 'model'
              ? '人脸头巾 @图2'
              : '场景锁定 @图3';
        const plusHtml = idx > 0 ? `<div class="pipe-arrow">+</div>` : '';
        return `
          ${plusHtml}
          <div class="pipe-node" data-pnode="${idx}">
            <div class="pipe-thumb" style="background:${escapeHtml(inp.bg || '#FFFFFF')};">
              <img src="${escapeHtml(inp.src)}" style="object-fit:${inp.fit || 'cover'}; object-position:${inp.focus || '50% 50%'};" />
            </div>
            <div class="pipe-info">
              <span class="pipe-step">INPUT ${escapeHtml(inp.badge)}</span>
              <span class="pipe-label">${escapeHtml(inp.labelZh)}</span>
              <span class="pipe-sub">${escapeHtml(subText)}</span>
            </div>
          </div>
        `;
      })
      .join('');

    const railHtml = segments
      .map((s, idx) => {
        const w = Math.max(0.5, (s.end || 0) - (s.start || 0));
        return `<div class="rail-slot" data-crail="${idx}" style="flex:${w};"><div class="rail-fill"></div></div>`;
      })
      .join('');

    const railLabelsHtml = segments
      .map((s, idx) => `<span data-clabel="${idx}">${escapeHtml(s.shortTag || s.tag || `S${idx + 1}`)}</span>`)
      .join('');

    const checksHtml = constraints
      .map(
        (c, idx) => `
      <div class="check-item" data-check="${idx}">
        <div class="check-dot">✓</div>
        <div>
          <div class="check-label">${escapeHtml(c.label)}</div>
          <div class="check-desc">${escapeHtml(c.desc)}</div>
        </div>
      </div>
    `,
      )
      .join('');

    stage.innerHTML = `
      <style>${buildStyles()}</style>
      <div class="tpl-c">
        <div class="blueprint-grid"></div>

        <header class="header" data-audit="header">
          <div class="top-meta">
            <span class="badge-pill">${escapeHtml(spec.badge || 'AI WORKFLOW TUTORIAL')}</span>
            <span class="top-spec">9:16 · ${formatTime(duration)} · ${inputs.length} INPUTS</span>
          </div>
          <h1 class="main-title" data-audit="title" data-audit-overflow="check">${titleHtml}</h1>
          <p class="subtitle" data-audit="subtitle">${escapeHtml(spec.subtitle || '')}</p>
        </header>

        <section class="pipeline-strip" id="c-pipe" data-audit="pipeline">
          <div class="pipe-head">
            <span>STEP 01 · 素材绑定与提示词管线</span>
            <span>${inputs.length} 张素材 + 结构化分镜词 → ${segments.length} 段成片</span>
          </div>
          <div class="pipe-nodes">
            ${inputNodesHtml}
            <div class="pipe-arrow">▶</div>
            <div class="pipe-engine-node">
              <span class="pipe-step">AI ENGINE</span>
              <span class="pipe-label">${escapeHtml(spec.modelLabel || '全能参考')}</span>
              <span class="pipe-sub">不传对标视频 · 纯词控节拍</span>
            </div>
          </div>
        </section>

        <main class="main-split" data-audit="main-split">
          <section class="monitor-card" id="c-monitor" data-audit="monitor">
            <div class="monitor-screen">
              <canvas class="video-canvas" id="c-video-canvas" width="536" height="986"></canvas>
              <div class="vf-corner vf-tl"></div>
              <div class="vf-corner vf-tr"></div>
              <div class="vf-corner vf-bl"></div>
              <div class="vf-corner vf-br"></div>
              <div class="monitor-hud-top">
                <span class="hud-tag" id="c-hud-tag">LOOK PREVIEW</span>
                <span class="hud-tc" id="c-hud-tc">00:00.0</span>
              </div>
            </div>
            <div class="monitor-timeline">
              <div class="rail-row">${railHtml}</div>
              <div class="rail-labels">${railLabelsHtml}</div>
            </div>
          </section>

          <aside class="inspector-col" id="c-inspector" data-audit="inspector">
            <div class="ins-card ins-shot-card">
              <div>
                <div class="ins-stage-row">
                  <span class="ins-stage-num" id="c-stage-num">STAGE 01 / ${String(segments.length).padStart(2, '0')}</span>
                  <span class="ins-stage-range" id="c-stage-range">00s–03s</span>
                </div>
                <div class="ins-stage-title" id="c-stage-title">三套快闪预览</div>
              </div>
              <div class="ins-prompt-box" id="c-prompt-box" data-audit="prompt-box" data-audit-overflow="check"></div>
            </div>

            <div class="ins-card ins-checks-card">
              <div class="checks-title">STEP 02 · 不翻车核心控制点</div>
              ${checksHtml}
            </div>
          </aside>
        </main>
      </div>
    `;

    els = {
      header: stage.querySelector('.header'),
      pipe: stage.querySelector('#c-pipe'),
      monitor: stage.querySelector('#c-monitor'),
      inspector: stage.querySelector('#c-inspector'),
      videoCanvas: stage.querySelector('#c-video-canvas'),
      hudTag: stage.querySelector('#c-hud-tag'),
      hudTc: stage.querySelector('#c-hud-tc'),
      railSlots: [...stage.querySelectorAll('.rail-slot')],
      railLabels: [...stage.querySelectorAll('[data-clabel]')],
      stageNum: stage.querySelector('#c-stage-num'),
      stageRange: stage.querySelector('#c-stage-range'),
      stageTitle: stage.querySelector('#c-stage-title'),
      promptBox: stage.querySelector('#c-prompt-box'),
      checks: [...stage.querySelectorAll('.check-item')],
    };
    lastRenderedSeg = -1;
  }

  function render(t) {
    // 1. Clean top-to-bottom modular entrance
    const uHead = MO.expoOut(seg(t, 0.0, 0.38));
    const uPipe = MO.expoOut(seg(t, 0.14, 0.44));
    const uMon = MO.expoOut(seg(t, 0.24, 0.48));
    const uIns = MO.expoOut(seg(t, 0.32, 0.48));

    els.header.style.opacity = String(uHead);
    els.header.style.transform = `translateY(${lerp(-16, 0, uHead).toFixed(2)}px)`;

    els.pipe.style.opacity = String(uPipe);
    els.pipe.style.transform = `translateY(${lerp(18, 0, uPipe).toFixed(2)}px)`;

    els.monitor.style.opacity = String(uMon);
    els.monitor.style.transform = `translateY(${lerp(24, 0, uMon).toFixed(2)}px)`;

    els.inspector.style.opacity = String(uIns);
    els.inspector.style.transform = `translateY(${lerp(24, 0, uIns).toFixed(2)}px)`;

    // 2. Draw crisp video frame
    framePlayer.drawToCanvas(els.videoCanvas, { fit: 'cover', focusX: 0.5, focusY: 0.48 });

    // 3. Synchronized Live Shot Inspector & Constraint Highlights
    const activeIdx = getActiveSegmentIndex(segments, t);
    const activeSeg = segments[activeIdx];
    const segProg = getSegmentLocalProgress(activeSeg, t);

    els.hudTc.textContent = formatTimeExact(t);

    if (activeSeg) {
      els.hudTag.textContent = activeSeg.tag || '';
      els.stageNum.textContent = `STAGE ${String(activeIdx + 1).padStart(2, '0')} / ${String(segments.length).padStart(2, '0')}`;
      els.stageRange.textContent = formatRange(activeSeg.start, activeSeg.end);
      els.stageTitle.textContent = activeSeg.title || activeSeg.tag || '';

      if (lastRenderedSeg !== activeIdx) {
        const kwChips = (activeSeg.keywords || [])
          .map((k, ki) => `<span class="ins-kw-chip" data-chip="${ki}"># ${escapeHtml(k)}</span>`)
          .join('');
        els.promptBox.innerHTML = `
          <div class="ins-prompt-text">${renderPromptBody(activeSeg.text, activeSeg.keywords)}</div>
          <div class="ins-kw-row">${kwChips}</div>
        `;
        lastRenderedSeg = activeIdx;
      }

      const segEnter = MO.expoOut(seg(t, activeSeg.start, 0.26));
      els.promptBox.style.opacity = String(clamp(segEnter * 1.15));
      els.promptBox.style.transform = `translateY(${lerp(8, 0, segEnter).toFixed(2)}px)`;

      const kws = els.promptBox.querySelectorAll('.kw');
      const chips = els.promptBox.querySelectorAll('.ins-kw-chip');
      kws.forEach((kw, kIdx) => {
        const threshold = kws.length <= 1 ? 0.1 : (kIdx / kws.length) * 0.62;
        const lit = segProg >= threshold;
        kw.classList.toggle('lit', lit);
        if (chips[kIdx]) chips[kIdx].classList.toggle('is-lit', lit);
      });

      // Highlight matching constraint card(s) for current segment
      const activeChecks = activeSeg.activeConstraints || [activeIdx % els.checks.length];
      els.checks.forEach((el, cIdx) => {
        el.classList.toggle('is-lit', activeChecks.includes(cIdx));
      });
    }

    // 4. Segmented monitor rail
    els.railSlots.forEach((slot, idx) => {
      const s = segments[idx];
      const fill = slot.querySelector('.rail-fill');
      const p = clamp((t - s.start) / Math.max(0.01, s.end - s.start), 0, 1);
      fill.style.width = `${(p * 100).toFixed(2)}%`;
    });
    els.railLabels.forEach((lbl, idx) => {
      lbl.classList.toggle('is-active', idx === activeIdx);
    });
  }

  return { mount, render };
}

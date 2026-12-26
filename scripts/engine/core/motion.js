// Deterministic motion, easing, timeline, and beat helpers for MG Recipe Studio

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const invLerp = (a, b, v) => (b === a ? 1 : clamp((v - a) / (b - a), 0, 1));
export const seg = (t, t0, dur) => (dur <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / dur, 0, 1));

export const MO = {
  linear: (u) => clamp(u),
  sineInOut: (u) => {
    const x = clamp(u);
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
  },
  cubicOut: (u) => {
    const x = 1 - clamp(u);
    return 1 - x * x * x;
  },
  cubicInOut: (u) => {
    const x = clamp(u);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },
  quintOut: (u) => {
    const x = 1 - clamp(u);
    return 1 - Math.pow(x, 5);
  },
  expoOut: (u) => {
    const x = clamp(u);
    return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  },
  expoInOut: (u) => {
    const x = clamp(u);
    if (x === 0 || x === 1) return x;
    return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
  },
  // Smooth C2 (Manim-style)
  smooth: (u) => {
    const x = clamp(u);
    return x * x * x * (x * (x * 6 - 15) + 10);
  },
  // Fast start, long graceful settle
  longTail: (u) => {
    const x = clamp(u);
    return 1 - Math.pow(1 - x, 4.2);
  },
  backOut: (u, s = 1.35) => {
    const x = clamp(u) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  },
  // Critically/lightly damped spring feel
  spring: (u, bounce = 0.14) => {
    const x = clamp(u);
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const decay = Math.exp(-7.5 * x);
    const freq = (1.5 + bounce * 6.5) * Math.PI;
    return 1 - decay * Math.cos(freq * x);
  },
  // Deterministic soft beat pulse (0..1) aligned to BPM + optional offset
  beatPulse: (t, bpm = 120, offset = 0) => {
    const period = 60 / Math.max(40, bpm);
    const phase = (((t - offset) % period) + period) % period;
    const norm = phase / period;
    return Math.exp(-norm * 6.5);
  },
};

export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec + 1e-6));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function formatTimeExact(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  const tenth = Math.floor((s - Math.floor(s)) * 10);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}.${tenth}`;
}

export function formatRange(start, end) {
  const fmt = (v) => (Number.isInteger(v) ? `${String(v).padStart(2, '0')}s` : `${v.toFixed(1)}s`);
  return `${fmt(start)}–${fmt(end)}`;
}

export function getActiveSegmentIndex(segments, t) {
  if (!segments || segments.length === 0) return -1;
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (t >= s.start && t < s.end) return i;
  }
  if (t < segments[0].start) return 0;
  return segments.length - 1;
}

export function getSegmentLocalProgress(segment, t) {
  if (!segment) return 0;
  return invLerp(segment.start, segment.end, t);
}

// Normalize user inputs from spreadsheet-like fields (product, model, background) or inputs[]
export function normalizeInputs(spec) {
  if (Array.isArray(spec.inputs) && spec.inputs.length > 0) {
    return spec.inputs.filter((item) => item && item.src);
  }
  const out = [];
  const raw = spec.assets || {};
  if (raw.product) {
    out.push({
      id: 'product',
      role: 'product',
      badge: '01',
      labelZh: '商品图',
      labelEn: 'PRODUCT',
      labelMs: 'PRODUK',
      fit: raw.productFit || 'contain',
      bg: raw.productBg || '#FFFFFF',
      src: raw.product,
    });
  }
  if (raw.model) {
    out.push({
      id: 'model',
      role: 'model',
      badge: '02',
      labelZh: '模特图',
      labelEn: 'MODEL',
      labelMs: 'MODEL',
      fit: raw.modelFit || 'cover',
      focus: raw.modelFocus || '50% 18%',
      bg: raw.modelBg || '#E9E4DC',
      src: raw.model,
    });
  }
  if (raw.background) {
    out.push({
      id: 'background',
      role: 'background',
      badge: '03',
      labelZh: '背景图',
      labelEn: 'BACKGROUND',
      labelMs: 'LATAR',
      fit: raw.backgroundFit || 'cover',
      focus: raw.backgroundFocus || '50% 50%',
      bg: '#1E2228',
      src: raw.background,
    });
  }
  return out;
}

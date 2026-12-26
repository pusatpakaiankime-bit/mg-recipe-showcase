// Deterministic pre-extracted frame player drawn to 2D Canvas

export class FramePlayer {
  constructor(videoMeta) {
    this.meta = videoMeta || {};
    this.fps = Number(this.meta.fps || 30);
    this.frameCount = Number(this.meta.frameCount || 0);
    this.duration = Number(this.meta.duration || 10);
    this.pattern = this.meta.framePattern || '/__frames__/f_{idx}.jpg';
    this.cache = new Map();
    this.maxCache = 18;
    this.currentImg = null;
    this.currentIdx = -1;
  }

  frameIndexForTime(t) {
    if (this.frameCount <= 0) return 1;
    const clamped = Math.max(0, Math.min(this.duration - 1e-4, t));
    const idx = Math.floor(clamped * this.fps) + 1;
    return Math.max(1, Math.min(this.frameCount, idx));
  }

  urlForIndex(idx) {
    const padded = String(idx).padStart(5, '0');
    return this.pattern.replace('{idx}', padded);
  }

  loadIndex(idx) {
    if (this.cache.has(idx)) {
      return Promise.resolve(this.cache.get(idx));
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'sync';
      img.onload = () => {
        this.cache.set(idx, img);
        if (this.cache.size > this.maxCache) {
          const oldestKey = this.cache.keys().next().value;
          if (oldestKey !== idx) this.cache.delete(oldestKey);
        }
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Video frame failed to load: ${this.urlForIndex(idx)}`));
      img.src = this.urlForIndex(idx);
    });
  }

  async prepare(videoTime) {
    if (this.frameCount <= 0) return null;
    const idx = this.frameIndexForTime(videoTime);
    const img = await this.loadIndex(idx);
    this.currentImg = img;
    this.currentIdx = idx;
    return img;
  }

  drawToCanvas(canvas, opts = {}) {
    if (!canvas || !this.currentImg) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = this.currentImg.naturalWidth || cw;
    const ih = this.currentImg.naturalHeight || ch;
    const fit = opts.fit || 'cover';
    const focusX = opts.focusX ?? 0.5;
    const focusY = opts.focusY ?? 0.5;
    const zoom = opts.zoom ?? 1.0;

    ctx.clearRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const scaleBase = fit === 'contain' ? Math.min(cw / iw, ch / ih) : Math.max(cw / iw, ch / ih);
    const scale = scaleBase * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * focusX;
    const dy = (ch - dh) * focusY;

    ctx.drawImage(this.currentImg, dx, dy, dw, dh);
  }
}

export function preloadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image asset failed to load: ${src}`));
    img.src = src;
  });
}

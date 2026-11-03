/** PDF raster settings — optimized for on-screen review vs higher fidelity. */
window.MusomoPdfExport = (() => {
  const STORAGE_KEY = 'musomo.pdfExportMode';
  const MODES = {
    optimized: {
      id: 'optimized',
      reportCanvasScale: 1.25,
      jpegQuality: 0.72,
      maxLongEdgePx: 1600
    },
    high: {
      id: 'high',
      reportCanvasScale: 2,
      jpegQuality: 0.9,
      maxLongEdgePx: 3200
    }
  };

  function getMode() {
    const stored = String(localStorage.getItem(STORAGE_KEY) || '').trim();
    return stored === 'high' ? 'high' : 'optimized';
  }

  function setMode(mode) {
    const next = mode === 'high' ? 'high' : 'optimized';
    localStorage.setItem(STORAGE_KEY, next);
    return next;
  }

  function getSettings() {
    return MODES[getMode()] || MODES.optimized;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Image load failed'));
      image.src = src;
    });
  }

  async function optimizeDataUrlForPdf(dataUrl, settings = getSettings()) {
    const src = String(dataUrl || '');
    if (!src.startsWith('data:')) return src;
    const img = await loadImage(src);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return src;
    const long = Math.max(w, h);
    const maxLong = Math.max(256, settings.maxLongEdgePx || 1600);
    const scale = long > maxLong ? maxLong / long : 1;
    const tw = Math.max(1, Math.round(w * scale));
    const th = Math.max(1, Math.round(h * scale));
    const canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d');
    if (!ctx) return src;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tw, th);
    ctx.drawImage(img, 0, 0, tw, th);
    const q = Math.min(1, Math.max(0.5, settings.jpegQuality ?? 0.72));
    return canvas.toDataURL('image/jpeg', q);
  }

  async function canvasToJpegDataUrl(canvas, settings = getSettings()) {
    const maxLong = Math.max(256, settings.maxLongEdgePx || 1600);
    const w = canvas.width;
    const h = canvas.height;
    const long = Math.max(w, h);
    if (long <= maxLong) {
      const q = Math.min(1, Math.max(0.5, settings.jpegQuality ?? 0.72));
      return canvas.toDataURL('image/jpeg', q);
    }
    const scale = maxLong / long;
    const tw = Math.max(1, Math.round(w * scale));
    const th = Math.max(1, Math.round(h * scale));
    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    const ctx = out.getContext('2d');
    if (!ctx) {
      const q = Math.min(1, Math.max(0.5, settings.jpegQuality ?? 0.72));
      return canvas.toDataURL('image/jpeg', q);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tw, th);
    ctx.drawImage(canvas, 0, 0, tw, th);
    const q = Math.min(1, Math.max(0.5, settings.jpegQuality ?? 0.72));
    return out.toDataURL('image/jpeg', q);
  }

  return {
    STORAGE_KEY,
    MODES,
    getMode,
    setMode,
    getSettings,
    optimizeDataUrlForPdf,
    canvasToJpegDataUrl
  };
})();

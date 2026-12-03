export const formatIndex = (idx) => String(idx + 1).padStart(2, '0');

// Strict client-side URL & local asset path guards (prevents javascript:/data: or protocol-relative injection)
export const isSafeHttpUrl = (url) => {
  if (!url) return false;
  try {
    const parsed = new URL(String(url).trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isSafeAssetPath = (path) => {
  const s = String(path || '').trim();
  return s.startsWith('/') && !s.startsWith('//') && !s.includes('..');
};

// Extracts clean 11-char YouTube video ID from youtu.be, watch?v=, shorts/, or embed/ URLs
export const extractYouTubeId = (urlOrId) => {
  const raw = String(urlOrId || '').trim();
  if (!raw) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : '';
};

// Zero-lag image preload & decode cache
export const loadedImageUrls = new Set();
const inflightImagePreloads = new Set();
export const trimmedImageUrlCache = new Map();
const trimmedImagePromiseCache = new Map();

export const getImageCandidates = (src) => {
  if (!src) return [];
  const list = [src];
  if (/\.png$/i.test(src)) {
    list.push(src.replace(/\.png$/i, '.jpg'));
    list.push(src.replace(/\.png$/i, '.webp'));
  } else if (/\.jpeg$/i.test(src)) {
    list.push(src.replace(/\.jpeg$/i, '.jpg'));
    list.push(src.replace(/\.jpeg$/i, '.png'));
  } else if (/\.jpg$/i.test(src)) {
    list.push(src.replace(/\.jpg$/i, '.png'));
    list.push(src.replace(/\.jpg$/i, '.webp'));
  }
  return list;
};

export const preloadImageUrl = (src) => {
  if (
    typeof window === 'undefined' ||
    !src ||
    loadedImageUrls.has(src) ||
    inflightImagePreloads.has(src)
  ) {
    return;
  }
  inflightImagePreloads.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    loadedImageUrls.add(src);
    inflightImagePreloads.delete(src);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  };
  img.onerror = () => {
    inflightImagePreloads.delete(src);
  };
  img.src = src;
};

const trimJobQueue = [];
let isTrimWorkerActive = false;

export const scheduleIdleWork = (fn, timeout = 500) => {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    return window.requestIdleCallback(fn, { timeout });
  }
  return setTimeout(fn, 32);
};

const flushTrimQueue = () => {
  if (isTrimWorkerActive || trimJobQueue.length === 0) return;
  isTrimWorkerActive = true;
  const nextJob = trimJobQueue.shift();
  scheduleIdleWork(() => {
    nextJob(() => {
      isTrimWorkerActive = false;
      if (trimJobQueue.length > 0) {
        setTimeout(flushTrimQueue, 16);
      }
    });
  }, 600);
};

export const getAutoTrimmedImageUrl = (src) => {
  if (typeof window === 'undefined' || !src) return Promise.resolve(src);
  if (trimmedImageUrlCache.has(src)) {
    return Promise.resolve(trimmedImageUrlCache.get(src));
  }
  if (trimmedImagePromiseCache.has(src)) {
    return trimmedImagePromiseCache.get(src);
  }

  const task = new Promise((resolve) => {
    trimJobQueue.push((done) => {
      const finish = (resultUrl) => {
        resolve(resultUrl);
        done();
      };

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        try {
          const natW = img.naturalWidth || img.width;
          const natH = img.naturalHeight || img.height;
          if (!natW || !natH) {
            finish(src);
            return;
          }

          const scanMax = 240;
          const scanScale = Math.min(1, scanMax / Math.max(natW, natH));
          const sw = Math.max(1, Math.round(natW * scanScale));
          const sh = Math.max(1, Math.round(natH * scanScale));

          const scanCanvas = document.createElement('canvas');
          scanCanvas.width = sw;
          scanCanvas.height = sh;
          const sctx = scanCanvas.getContext('2d', { willReadFrequently: true });
          if (!sctx) {
            finish(src);
            return;
          }
          sctx.drawImage(img, 0, 0, sw, sh);
          const { data } = sctx.getImageData(0, 0, sw, sh);

          const cornerIdx = [
            0,
            (sw - 1) * 4,
            (sh - 1) * sw * 4,
            ((sh - 1) * sw + (sw - 1)) * 4,
          ];
          const hasTransparentCorners = cornerIdx.some((i) => data[i + 3] < 24);

          let bgR = 0;
          let bgG = 0;
          let bgB = 0;
          let useSolidBgTrim = false;

          if (!hasTransparentCorners) {
            bgR = data[cornerIdx[0]];
            bgG = data[cornerIdx[0] + 1];
            bgB = data[cornerIdx[0] + 2];
            const allCornersMatch = cornerIdx.every(
              (i) =>
                Math.abs(data[i] - bgR) +
                  Math.abs(data[i + 1] - bgG) +
                  Math.abs(data[i + 2] - bgB) <=
                24
            );
            if (allCornersMatch) {
              useSolidBgTrim = true;
            }
          }

          if (!hasTransparentCorners && !useSolidBgTrim) {
            trimmedImageUrlCache.set(src, src);
            finish(src);
            return;
          }

          let minX = sw;
          let minY = sh;
          let maxX = -1;
          let maxY = -1;
          const stride = 2;

          for (let y = 0; y < sh; y += stride) {
            const row = y * sw;
            for (let x = 0; x < sw; x += stride) {
              const idx = (row + x) * 4;
              let isContent = false;
              if (hasTransparentCorners) {
                isContent = data[idx + 3] >= 18;
              } else {
                const diff =
                  Math.abs(data[idx] - bgR) +
                  Math.abs(data[idx + 1] - bgG) +
                  Math.abs(data[idx + 2] - bgB);
                isContent = diff > 28;
              }
              if (isContent) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          if (maxX <= minX || maxY <= minY) {
            trimmedImageUrlCache.set(src, src);
            finish(src);
            return;
          }

          const trimW = maxX - minX + stride;
          const trimH = maxY - minY + stride;
          const areaRatio = (trimW * trimH) / (sw * sh);

          if (areaRatio > 0.94 || areaRatio < 0.08) {
            trimmedImageUrlCache.set(src, src);
            finish(src);
            return;
          }

          const pad = Math.max(4, Math.ceil(stride / scanScale) + 2);
          const sx = Math.max(0, Math.floor(minX / scanScale) - pad);
          const sy = Math.max(0, Math.floor(minY / scanScale) - pad);
          const ex = Math.min(natW, Math.ceil((maxX + stride) / scanScale) + pad);
          const ey = Math.min(natH, Math.ceil((maxY + stride) / scanScale) + pad);
          const cropW = Math.max(1, ex - sx);
          const cropH = Math.max(1, ey - sy);

          const outMax = 960;
          const outScale = Math.min(1, outMax / Math.max(cropW, cropH));
          const outCanvas = document.createElement('canvas');
          outCanvas.width = Math.max(1, Math.round(cropW * outScale));
          outCanvas.height = Math.max(1, Math.round(cropH * outScale));
          const octx = outCanvas.getContext('2d');
          if (!octx) {
            finish(src);
            return;
          }

          octx.drawImage(
            img,
            sx,
            sy,
            cropW,
            cropH,
            0,
            0,
            outCanvas.width,
            outCanvas.height
          );

          if (typeof outCanvas.toBlob === 'function') {
            outCanvas.toBlob(
              (blob) => {
                if (blob) {
                  const blobUrl = URL.createObjectURL(blob);
                  trimmedImageUrlCache.set(src, blobUrl);
                  loadedImageUrls.add(blobUrl);
                  finish(blobUrl);
                } else {
                  finish(src);
                }
              },
              'image/png'
            );
          } else {
            const dataUrl = outCanvas.toDataURL('image/png');
            trimmedImageUrlCache.set(src, dataUrl);
            loadedImageUrls.add(dataUrl);
            finish(dataUrl);
          }
        } catch {
          trimmedImageUrlCache.set(src, src);
          finish(src);
        }
      };
      img.onerror = () => finish(src);
      img.src = src;
    });
    flushTrimQueue();
  });

  trimmedImagePromiseCache.set(src, task);
  return task;
};

export const preloadProjectImages = (project) => {
  if (!project) return;
  const immediate = [];
  const deferred = [];

  if (project.coverSrc) immediate.push(project.coverSrc);
  (project.chapters || []).forEach((chapter, chIdx) => {
    if (chapter.bgSrc) {
      if (chIdx === 0) immediate.push(chapter.bgSrc);
      else deferred.push(chapter.bgSrc);
    }
    (chapter.assets || []).forEach((asset, aIdx) => {
      if (asset.src && asset.type !== 'pdf' && asset.type !== 'video') {
        if (chIdx === 0 && aIdx < 5) {
          immediate.push(asset.src);
        } else {
          deferred.push(asset.src);
        }
      }
    });
  });

  immediate.forEach((u) => preloadImageUrl(u));

  if (deferred.length > 0) {
    let idx = 0;
    const pumpNextBatch = () => {
      const batchEnd = Math.min(idx + 3, deferred.length);
      for (; idx < batchEnd; idx += 1) {
        preloadImageUrl(deferred[idx]);
      }
      if (idx < deferred.length) {
        scheduleIdleWork(pumpNextBatch, 1000);
      }
    };
    scheduleIdleWork(pumpNextBatch, 800);
  }
};

// PDF.js offscreen rendering helpers
const PDFJS_CDN_SCRIPT =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_CDN_WORKER =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfJsLoadPromise = null;
const pdfDocPromiseCache = new Map();
const pdfPageImageCache = new Map();
const pdfPageRenderQueue = new Map();

export const loadPdfJs = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
    return Promise.resolve(window.pdfjsLib);
  }
  if (pdfJsLoadPromise) return pdfJsLoadPromise;

  pdfJsLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-pdfjs="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF.js failed to initialize'));
        }
      });
      existing.addEventListener('error', () =>
        reject(new Error('Failed to load PDF.js'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = PDFJS_CDN_SCRIPT;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.dataset.pdfjs = 'true';
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
        resolve(window.pdfjsLib);
      } else {
        pdfJsLoadPromise = null;
        reject(new Error('PDF.js global missing'));
      }
    };
    script.onerror = () => {
      pdfJsLoadPromise = null;
      reject(new Error('PDF.js CDN load error'));
    };
    document.head.appendChild(script);
  });

  return pdfJsLoadPromise;
};

export const getCachedPdfDocument = (src) => {
  if (!isSafeAssetPath(src)) {
    return Promise.reject(new Error('Blocked unsafe PDF source path'));
  }
  if (pdfDocPromiseCache.has(src)) return pdfDocPromiseCache.get(src);

  const promise = loadPdfJs()
    .then((pdfjsLib) =>
      pdfjsLib.getDocument({
        url: src,
        isEvalSupported: false,
        disableAutoFetch: false,
        disableStream: false,
      }).promise
    )
    .catch((err) => {
      pdfDocPromiseCache.delete(src);
      throw err;
    });

  pdfDocPromiseCache.set(src, promise);
  return promise;
};

export const renderPdfPageToImage = (src, pageNum, targetWidth = 960) => {
  if (!src || !pageNum || pageNum < 1) return Promise.resolve(null);
  const key = `${src}::${pageNum}::${targetWidth}`;
  if (pdfPageImageCache.has(key)) {
    return Promise.resolve(pdfPageImageCache.get(key));
  }
  if (pdfPageRenderQueue.has(key)) {
    return pdfPageRenderQueue.get(key);
  }

  let detectedTotalPages = 1;
  const job = getCachedPdfDocument(src)
    .then((pdfDoc) => {
      detectedTotalPages = pdfDoc.numPages || 1;
      if (pageNum > detectedTotalPages) return null;
      return pdfDoc.getPage(pageNum);
    })
    .then((page) => {
      if (!page) return null;
      const baseVp = page.getViewport({ scale: 1 });
      const dpr = Math.min(
        typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
        1.75
      );
      const scale = (targetWidth / Math.max(baseVp.width, 1)) * dpr;
      const viewport = page.getViewport({ scale });

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.floor(viewport.width));
      offscreen.height = Math.max(1, Math.floor(viewport.height));
      const ctx = offscreen.getContext('2d', { alpha: false });
      if (!ctx) return null;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, offscreen.width, offscreen.height);

      return page
        .render({
          canvasContext: ctx,
          viewport,
        })
        .promise.then(() => {
          const dataUrl = offscreen.toDataURL('image/jpeg', 0.93);
          const result = {
            url: dataUrl,
            width: baseVp.width,
            height: baseVp.height,
            aspectRatio: baseVp.width / Math.max(baseVp.height, 1),
            numPages: detectedTotalPages,
          };
          pdfPageImageCache.set(key, result);
          pdfPageRenderQueue.delete(key);
          return result;
        });
    })
    .catch((err) => {
      pdfPageRenderQueue.delete(key);
      throw err;
    });

  pdfPageRenderQueue.set(key, job);
  return job;
};

export type PhotoRotateDeg = 90 | -90 | 180;

export interface PhotoEntry {
  src: string;
  alt: string;
  rotateDeg?: PhotoRotateDeg;
}

export function bakeRotatedCanvas(
  img: HTMLImageElement,
  maxSide: number,
  rotateDeg?: PhotoRotateDeg
): HTMLCanvasElement | HTMLImageElement {
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (!nw || !nh) return img;

  const scale = Math.min(1, maxSide / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));

  const off = document.createElement('canvas');
  const quarterTurn = rotateDeg === 90 || rotateDeg === -90;
  const rotated = quarterTurn || rotateDeg === 180;
  off.width = quarterTurn ? h : w;
  off.height = quarterTurn ? w : h;
  const octx = off.getContext('2d', { alpha: false });
  if (!octx) return img;

  if (rotated) {
    octx.translate(off.width / 2, off.height / 2);
    octx.rotate((rotateDeg * Math.PI) / 180);
    octx.drawImage(img, -w / 2, -h / 2, w, h);
  } else {
    octx.drawImage(img, 0, 0, w, h);
  }
  return off;
}

/**
 * Loads photos sequentially in index order with bounded concurrency so early
 * frames (0, 1, 2...) finish immediately without flooding the browser.
 * Never aborts on prop transitions unless explicitly disposed on unmount.
 */
export function startOrderedPhotoQueue(
  photos: PhotoEntry[],
  onPhotoLoaded: (idx: number, img: HTMLImageElement) => void,
  concurrency = 5
): () => void {
  let disposed = false;
  let nextIdx = 0;

  const loadOne = (idx: number, attempt = 0) => {
    if (disposed || idx >= photos.length) return;
    const photo = photos[idx];
    const img = new Image();

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled || disposed) return;
      settled = true;

      if (ok && img.naturalWidth > 0) {
        onPhotoLoaded(idx, img);
        pump();
      } else if (attempt < 1) {
        window.setTimeout(() => {
          loadOne(idx, attempt + 1);
        }, 500);
      } else {
        pump();
      }
    };

    const handleLoad = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => {})
          .finally(() => finish(true));
      } else {
        finish(true);
      }
    };

    img.onload = handleLoad;
    img.onerror = () => finish(false);
    img.src = photo.src;

    if (img.complete && img.naturalWidth > 0) {
      handleLoad();
    }
  };

  const pump = () => {
    if (disposed) return;
    if (nextIdx < photos.length) {
      const idx = nextIdx++;
      loadOne(idx);
    }
  };

  const initialWorkers = Math.min(concurrency, photos.length);
  for (let i = 0; i < initialWorkers; i++) {
    pump();
  }

  return () => {
    disposed = true;
  };
}

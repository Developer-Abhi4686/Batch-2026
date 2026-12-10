import { RefObject, useEffect, useRef } from 'react';

export interface FlashbackPhoto {
  src: string;
  alt: string;
  rotateDeg?: 90 | -90;
}

interface FlashbackCanvasProps {
  active: boolean;
  preload?: boolean;
  photos: FlashbackPhoto[];
  audioRef: RefObject<HTMLAudioElement | null>;
  songStartSec: number;
  durationSec: number;
  frameSec: number;
  onSecondChange: (songSec: number) => void;
  onComplete: () => void;
}

type CachedBitmap = HTMLCanvasElement | HTMLImageElement;

function bakeOffscreenFrame(
  img: HTMLImageElement,
  maxSide: number,
  rotateDeg?: 90 | -90
): CachedBitmap {
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (!nw || !nh) return img;

  const scale = Math.min(1, maxSide / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * scale));
  const h = Math.max(1, Math.round(nh * scale));

  const off = document.createElement('canvas');
  const rotated = rotateDeg === 90 || rotateDeg === -90;
  off.width = rotated ? h : w;
  off.height = rotated ? w : h;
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

export function FlashbackCanvas({
  active,
  preload = false,
  photos,
  audioRef,
  songStartSec,
  durationSec,
  frameSec,
  onSecondChange,
  onComplete,
}: FlashbackCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<(CachedBitmap | null)[]>([]);
  const preloadStartedRef = useRef(false);
  const onSecondChangeRef = useRef(onSecondChange);
  const onCompleteRef = useRef(onComplete);

  onSecondChangeRef.current = onSecondChange;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    preloadStartedRef.current = false;
    cacheRef.current = new Array(photos.length).fill(null);
  }, [photos]);

  // Preload and pre-bake photos once the intro starts (never on initial page load)
  useEffect(() => {
    if ((!active && !preload) || preloadStartedRef.current) return;
    preloadStartedRef.current = true;

    let cancelled = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const maxSide = Math.min(
      1920,
      Math.max(1080, Math.round(Math.max(window.innerWidth, window.innerHeight) * dpr))
    );

    photos.forEach((photo, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = photo.src;

      const store = () => {
        if (!cancelled) {
          cacheRef.current[idx] = bakeOffscreenFrame(img, maxSide, photo.rotateDeg);
        }
      };

      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(store)
          .catch(() => {
            if (img.complete && img.naturalWidth > 0) store();
          });
      } else {
        img.onload = store;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [active, preload, photos]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let lastDrawnIdx = -1;
    let lastDrawnW = 0;
    let lastDrawnH = 0;
    let lastWholeSec = -1;
    let completed = false;
    const startedAt = performance.now();

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(window.innerWidth * dpr));
      const targetH = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const drawIndex = (idx: number) => {
      syncCanvasSize();
      const cw = canvas.width;
      const ch = canvas.height;
      if (idx === lastDrawnIdx && cw === lastDrawnW && ch === lastDrawnH) return;

      let frame = cacheRef.current[idx];
      if (!frame) {
        // Fallback to any already-decoded frame if user skipped right to flashback
        for (let offset = 1; offset < photos.length; offset++) {
          const candidate = cacheRef.current[(idx - offset + photos.length) % photos.length];
          if (candidate) {
            frame = candidate;
            break;
          }
        }
        if (!frame) return;
      }

      const sw = frame instanceof HTMLCanvasElement ? frame.width : frame.naturalWidth;
      const sh = frame instanceof HTMLCanvasElement ? frame.height : frame.naturalHeight;
      if (!sw || !sh) return;

      const scaleContain = Math.min(cw / sw, ch / sh);
      const scaleCover = Math.max(cw / sw, ch / sh);
      const useCover = scaleCover / scaleContain <= 1.38;
      const scale = useCover ? scaleCover : scaleContain;

      const dw = sw * scale;
      const dh = sh * scale;
      const dx = (cw - dw) * 0.5;
      const dy = useCover ? (ch - dh) * 0.35 : (ch - dh) * 0.5;

      ctx.fillStyle = '#0f0d0a';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(frame, dx, dy, dw, dh);

      if (frame === cacheRef.current[idx]) {
        lastDrawnIdx = idx;
        lastDrawnW = cw;
        lastDrawnH = ch;
      }
    };

    const tick = (now: number) => {
      if (completed) return;
      const fallbackElapsed = (now - startedAt) / 1000;
      const audio = audioRef.current;
      const elapsedSec =
        audio && !audio.paused && audio.currentTime >= songStartSec
          ? audio.currentTime - songStartSec
          : fallbackElapsed;

      if (elapsedSec >= durationSec) {
        completed = true;
        onCompleteRef.current();
        return;
      }

      const wholeSec = Math.floor(songStartSec + elapsedSec);
      if (wholeSec !== lastWholeSec) {
        lastWholeSec = wholeSec;
        onSecondChangeRef.current(wholeSec);
      }

      const idx = Math.floor(Math.max(0, elapsedSec) / frameSec) % photos.length;
      drawIndex(idx);

      rafId = window.requestAnimationFrame(tick);
    };

    drawIndex(0);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, audioRef, durationSec, frameSec, photos.length, songStartSec]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="fb-canvas" aria-label="Memory flashback" />;
}

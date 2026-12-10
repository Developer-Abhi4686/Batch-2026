import { RefObject, useEffect, useRef } from 'react';
import { bakeRotatedCanvas, startOrderedPhotoQueue } from '../utils/canvasPhoto';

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
  const loadedIndicesRef = useRef<number[]>([]);
  const disposeLoaderRef = useRef<(() => void) | null>(null);
  const preloadStartedRef = useRef(false);
  const onSecondChangeRef = useRef(onSecondChange);
  const onCompleteRef = useRef(onComplete);

  onSecondChangeRef.current = onSecondChange;
  onCompleteRef.current = onComplete;

  // Reset and clean up only when photos list changes or component unmounts
  useEffect(() => {
    preloadStartedRef.current = false;
    cacheRef.current = new Array(photos.length).fill(null);
    loadedIndicesRef.current = [];
    return () => {
      disposeLoaderRef.current?.();
      disposeLoaderRef.current = null;
    };
  }, [photos]);

  // Start ordered preloading once intro starts; never abort when preload -> active changes
  useEffect(() => {
    if ((!active && !preload) || preloadStartedRef.current) return;
    preloadStartedRef.current = true;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const maxSide = Math.min(
      1440,
      Math.max(900, Math.round(Math.max(window.innerWidth, window.innerHeight) * dpr))
    );

    disposeLoaderRef.current = startOrderedPhotoQueue(
      photos,
      (idx, img) => {
        cacheRef.current[idx] = bakeRotatedCanvas(img, maxSide, photos[idx]?.rotateDeg);
        loadedIndicesRef.current.push(idx);
      },
      5
    );
  }, [active, preload, photos]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let lastDrawnSlot = -1;
    let lastDrawnW = 0;
    let lastDrawnH = 0;
    let lastWholeSec = -1;
    let completed = false;
    const startedAt = performance.now();

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(1, Math.round(window.innerWidth * dpr));
      const targetH = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const pickReadyFrame = (
      targetIdx: number
    ): { frame: CachedBitmap; slotKey: number } | null => {
      const direct = cacheRef.current[targetIdx];
      if (direct) {
        return { frame: direct, slotKey: targetIdx };
      }
      const loaded = loadedIndicesRef.current;
      if (loaded.length === 0) return null;
      const fallbackIdx = loaded[targetIdx % loaded.length];
      const fallback = cacheRef.current[fallbackIdx];
      return fallback ? { frame: fallback, slotKey: fallbackIdx } : null;
    };

    const drawIndex = (idx: number) => {
      syncCanvasSize();
      const cw = canvas.width;
      const ch = canvas.height;

      const picked = pickReadyFrame(idx);
      if (!picked) {
        if (lastDrawnW !== cw || lastDrawnH !== ch) {
          ctx.fillStyle = '#0f0d0a';
          ctx.fillRect(0, 0, cw, ch);
          lastDrawnW = cw;
          lastDrawnH = ch;
        }
        return;
      }

      if (picked.slotKey === lastDrawnSlot && cw === lastDrawnW && ch === lastDrawnH) {
        return;
      }

      const { frame, slotKey } = picked;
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

      lastDrawnSlot = slotKey;
      lastDrawnW = cw;
      lastDrawnH = ch;
    };

    const tick = (now: number) => {
      if (completed) return;

      // Keep frame progression strictly monotonic so audio buffering never freezes photos
      const elapsedSec = (now - startedAt) / 1000;

      if (elapsedSec >= durationSec) {
        completed = true;
        onCompleteRef.current();
        return;
      }

      const audio = audioRef.current;
      const audioDisplaySec =
        audio && !audio.paused && audio.currentTime >= songStartSec
          ? audio.currentTime
          : songStartSec + elapsedSec;

      const wholeSec = Math.floor(audioDisplaySec);
      if (wholeSec !== lastWholeSec) {
        lastWholeSec = wholeSec;
        onSecondChangeRef.current(wholeSec);
      }

      if (photos.length > 0) {
        const idx = Math.floor(Math.max(0, elapsedSec) / frameSec) % photos.length;
        drawIndex(idx);
      }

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

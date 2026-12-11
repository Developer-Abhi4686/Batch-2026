import { RefObject, useEffect, useRef } from 'react';
import { bakeRotatedCanvas, startOrderedPhotoQueue } from '../utils/canvasPhoto';

export interface FlashbackPhoto {
  src: string;
  alt: string;
  rotateDeg?: 90 | -90 | 180;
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
    let lastSwitchAt: number | null = null;
    let nextOrderedIdx = 0;
    let completed = false;
    const startedAt = performance.now();
    const frameMs = Math.max(40, frameSec * 1000);

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(1, Math.round(window.innerWidth * dpr));
      const targetH = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const pickNextReadySlot = (): { frame: CachedBitmap; slotKey: number } | null => {
      const total = photos.length;
      if (total === 0) return null;

      const readyCount = loadedIndicesRef.current.length;
      if (readyCount === 0) return null;

      for (let offset = 0; offset < total; offset++) {
        const candidate = (nextOrderedIdx + offset) % total;
        const frame = cacheRef.current[candidate];
        if (!frame) continue;
        if (readyCount > 1 && candidate === lastDrawnSlot) continue;
        return { frame, slotKey: candidate };
      }

      // Fallback when only 1 photo is decoded so far
      const fallbackIdx = loadedIndicesRef.current[0];
      const fallback = cacheRef.current[fallbackIdx];
      return fallback ? { frame: fallback, slotKey: fallbackIdx } : null;
    };

    const drawFrame = (frame: CachedBitmap, slotKey: number) => {
      syncCanvasSize();
      const cw = canvas.width;
      const ch = canvas.height;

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

    const ensureBackground = () => {
      syncCanvasSize();
      const cw = canvas.width;
      const ch = canvas.height;
      if (lastDrawnW !== cw || lastDrawnH !== ch) {
        ctx.fillStyle = '#0f0d0a';
        ctx.fillRect(0, 0, cw, ch);
        lastDrawnW = cw;
        lastDrawnH = ch;
      }
    };

    const tick = (now: number) => {
      if (completed) return;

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

      if (lastSwitchAt === null) {
        const first = pickNextReadySlot();
        if (first) {
          drawFrame(first.frame, first.slotKey);
          nextOrderedIdx = (first.slotKey + 1) % photos.length;
          lastSwitchAt = now;
        } else {
          ensureBackground();
        }
      } else if (now - lastSwitchAt >= frameMs) {
        const next = pickNextReadySlot();
        if (next) {
          if (next.slotKey !== lastDrawnSlot) {
            drawFrame(next.frame, next.slotKey);
          }
          nextOrderedIdx = (next.slotKey + 1) % photos.length;
        }
        // Keep exact uniform frame cadence without catching up multiple skipped frames
        lastSwitchAt = now - lastSwitchAt >= frameMs * 2 ? now : lastSwitchAt + frameMs;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    ensureBackground();
    const initial = pickNextReadySlot();
    if (initial) {
      drawFrame(initial.frame, initial.slotKey);
      nextOrderedIdx = (initial.slotKey + 1) % photos.length;
      lastSwitchAt = startedAt;
    }
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, audioRef, durationSec, frameSec, photos.length, songStartSec]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="fb-canvas" aria-label="Memory flashback" />;
}

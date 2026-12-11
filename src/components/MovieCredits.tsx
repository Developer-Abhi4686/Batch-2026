import { RefObject, useEffect, useRef } from 'react';
import { MemoryPhoto } from '../data/photos';
import { bakeRotatedCanvas, startOrderedPhotoQueue } from '../utils/canvasPhoto';

interface MovieCreditsProps {
  active: boolean;
  preload?: boolean;
  photos: MemoryPhoto[];
  audioRef: RefObject<HTMLAudioElement | null>;
  songStartSec: number;
  onDone: () => void;
}

interface CompactPhotoEntry {
  url: string;
  isObjectUrl: boolean;
  width: number;
  height: number;
}

const DEFAULT_CREDITS_SONG_REMAINING_SEC = 127.5;
const END_PAUSE_SEC = 1.6;
const CROSSFADE_MS = 340;
const MAX_CREDIT_PHOTO_SIDE = 1280;
const LOOKAHEAD_DECODE_COUNT = 8;

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - (1 - clamped) * (1 - clamped) * (1 - clamped);
}

function drawFittedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number
) {
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (!sw || !sh || !cw || !ch) return;

  const imgRatio = sw / sh;
  const paneRatio = cw / ch;
  const ratioDiff = Math.max(imgRatio / paneRatio, paneRatio / imgRatio);
  const useCover = ratioDiff <= 1.45;

  const scale = useCover ? Math.max(cw / sw, ch / sh) : Math.min(cw / sw, ch / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = useCover ? (cw - dw) * 0.5 : (cw - dw) * 0.44;
  const dy = useCover ? (ch - dh) * 0.35 : (ch - dh) * 0.5;

  ctx.drawImage(img, dx, dy, dw, dh);
}

export function MovieCredits({
  active,
  preload = false,
  photos,
  audioRef,
  songStartSec,
  onDone,
}: MovieCreditsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paneRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rollPaneRef = useRef<HTMLDivElement | null>(null);

  const compactCacheRef = useRef<(CompactPhotoEntry | null)[]>([]);
  const decodedCacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const decodingSetRef = useRef<Set<number>>(new Set());
  const readyCountRef = useRef(0);
  const preloadStartedRef = useRef(false);
  const disposeLoaderRef = useRef<(() => void) | null>(null);
  const disposedRef = useRef(false);
  const onDoneRef = useRef(onDone);

  onDoneRef.current = onDone;

  // Reset and release object URLs only when photos array changes or unmounts
  useEffect(() => {
    disposedRef.current = false;
    preloadStartedRef.current = false;
    compactCacheRef.current = new Array(photos.length).fill(null);
    decodedCacheRef.current.clear();
    decodingSetRef.current.clear();
    readyCountRef.current = 0;

    return () => {
      disposedRef.current = true;
      disposeLoaderRef.current?.();
      disposeLoaderRef.current = null;
      for (const entry of compactCacheRef.current) {
        if (entry?.isObjectUrl) {
          URL.revokeObjectURL(entry.url);
        }
      }
      compactCacheRef.current = [];
      decodedCacheRef.current.clear();
      decodingSetRef.current.clear();
    };
  }, [photos]);

  // Helper to ensure an index is decoded and ready for instant zero-lag canvas blitting
  const ensureIdxDecoded = (idx: number) => {
    if (disposedRef.current) return;
    if (decodedCacheRef.current.has(idx) || decodingSetRef.current.has(idx)) return;
    const entry = compactCacheRef.current[idx];
    if (!entry) return;

    decodingSetRef.current.add(idx);
    const img = new Image();
    img.decoding = 'async';

    const finish = (ok: boolean) => {
      decodingSetRef.current.delete(idx);
      if (disposedRef.current) return;
      if (ok && (img.naturalWidth || img.width) > 0) {
        decodedCacheRef.current.set(idx, img);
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
    img.src = entry.url;

    if (img.complete && img.naturalWidth > 0) {
      handleLoad();
    }
  };

  // Start ordered preloading + downscaling early; never abort on preload -> active transitions
  useEffect(() => {
    if ((!active && !preload) || preloadStartedRef.current || photos.length === 0) return;
    preloadStartedRef.current = true;

    disposeLoaderRef.current = startOrderedPhotoQueue(
      photos,
      (idx, loadedImg) => {
        if (disposedRef.current || compactCacheRef.current[idx]) return;
        const photo = photos[idx];
        const nw = loadedImg.naturalWidth || loadedImg.width;
        const nh = loadedImg.naturalHeight || loadedImg.height;
        if (!nw || !nh) return;

        const needsBake =
          photo.rotateDeg === 90 ||
          photo.rotateDeg === -90 ||
          photo.rotateDeg === 180 ||
          Math.max(nw, nh) > MAX_CREDIT_PHOTO_SIDE;

        if (!needsBake) {
          compactCacheRef.current[idx] = {
            url: photo.src,
            isObjectUrl: false,
            width: nw,
            height: nh,
          };
          readyCountRef.current += 1;
          if (idx < LOOKAHEAD_DECODE_COUNT) {
            decodedCacheRef.current.set(idx, loadedImg);
          }
          return;
        }

        const baked = bakeRotatedCanvas(loadedImg, MAX_CREDIT_PHOTO_SIDE, photo.rotateDeg);
        if (!(baked instanceof HTMLCanvasElement)) {
          compactCacheRef.current[idx] = {
            url: photo.src,
            isObjectUrl: false,
            width: nw,
            height: nh,
          };
          readyCountRef.current += 1;
          return;
        }

        const bw = baked.width;
        const bh = baked.height;
        baked.toBlob(
          (blob) => {
            if (disposedRef.current || compactCacheRef.current[idx]) return;
            const url = blob ? URL.createObjectURL(blob) : baked.toDataURL('image/jpeg', 0.86);
            compactCacheRef.current[idx] = {
              url,
              isObjectUrl: Boolean(blob),
              width: bw,
              height: bh,
            };
            readyCountRef.current += 1;
            if (idx < LOOKAHEAD_DECODE_COUNT) {
              ensureIdxDecoded(idx);
            }
          },
          'image/jpeg',
          0.86
        );
      },
      5
    );
  }, [active, preload, photos]);

  // Strict fixed-cadence animation & zero-lag canvas photo rendering
  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    const pane = paneRef.current;
    const track = trackRef.current;
    const rollPane = rollPaneRef.current;
    if (!canvas || !pane || !track || !rollPane) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let completed = false;
    let lastSwitchAt: number | null = null;
    let fadeStartAt: number | null = null;
    let currentShownIdx = -1;
    let currentImg: HTMLImageElement | null = null;
    let prevImg: HTMLImageElement | null = null;
    let nextOrderedIdx = 0;
    let lastPaintedW = 0;
    let lastPaintedH = 0;
    let needsRepaint = true;

    const startedAt = performance.now();
    const audio = audioRef.current;
    const lockedSongSec =
      audio && Number.isFinite(audio.duration) && audio.duration > songStartSec + 10
        ? audio.duration - songStartSec
        : DEFAULT_CREDITS_SONG_REMAINING_SEC;

    const totalRollDurationSec = Math.max(90, lockedSongSec - END_PAUSE_SEC);
    const photoHoldMs =
      photos.length > 0 ? (totalRollDurationSec / photos.length) * 1000 : 1500;

    const warmupWindow = (startIdx: number) => {
      const total = photos.length;
      if (total === 0) return;

      const keepSet = new Set<number>();
      if (currentShownIdx >= 0) keepSet.add(currentShownIdx);
      for (let offset = 0; offset < LOOKAHEAD_DECODE_COUNT; offset++) {
        const idx = (startIdx + offset) % total;
        keepSet.add(idx);
        if (compactCacheRef.current[idx] && !decodedCacheRef.current.has(idx)) {
          ensureIdxDecoded(idx);
        }
      }

      // Evict decoded bitmaps outside active window so mobile GPUs stay fast
      for (const cachedIdx of decodedCacheRef.current.keys()) {
        if (!keepSet.has(cachedIdx) && decodedCacheRef.current.size > LOOKAHEAD_DECODE_COUNT + 4) {
          decodedCacheRef.current.delete(cachedIdx);
        }
      }
    };

    const pickNextDecodedIdx = (): number | null => {
      const total = photos.length;
      if (total === 0 || readyCountRef.current === 0) return null;

      warmupWindow(nextOrderedIdx);

      for (let offset = 0; offset < total; offset++) {
        const candidate = (nextOrderedIdx + offset) % total;
        const decoded = decodedCacheRef.current.get(candidate);
        if (!decoded) continue;
        if (decodedCacheRef.current.size > 1 && candidate === currentShownIdx) continue;
        return candidate;
      }

      // If no decoded image is ready yet (cold start), trigger decode on first ready slot
      for (let offset = 0; offset < total; offset++) {
        const candidate = (nextOrderedIdx + offset) % total;
        if (compactCacheRef.current[candidate]) {
          ensureIdxDecoded(candidate);
          break;
        }
      }

      return null;
    };

    const showIndex = (idx: number, now: number) => {
      const nextDecoded = decodedCacheRef.current.get(idx);
      if (!nextDecoded) return;

      prevImg = currentImg && currentShownIdx !== idx ? currentImg : null;
      currentImg = nextDecoded;
      currentShownIdx = idx;
      nextOrderedIdx = (idx + 1) % photos.length;
      fadeStartAt = now;
      needsRepaint = true;
      warmupWindow(nextOrderedIdx);
    };

    const syncCanvasSize = (): boolean => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(1, Math.round((pane.clientWidth || window.innerWidth * 0.62) * dpr));
      const targetH = Math.max(1, Math.round((pane.clientHeight || window.innerHeight) * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastPaintedW = targetW;
        lastPaintedH = targetH;
        return true;
      }
      return lastPaintedW !== targetW || lastPaintedH !== targetH;
    };

    const paintCanvas = (now: number) => {
      const sizeChanged = syncCanvasSize();
      const cw = canvas.width;
      const ch = canvas.height;

      if (!currentImg) {
        if (sizeChanged || needsRepaint) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#070605';
          ctx.fillRect(0, 0, cw, ch);
          needsRepaint = false;
        }
        return;
      }

      const elapsedFadeMs = fadeStartAt !== null ? now - fadeStartAt : CROSSFADE_MS;
      const fading = Boolean(prevImg && elapsedFadeMs < CROSSFADE_MS);
      if (!sizeChanged && !needsRepaint && !fading) {
        return;
      }

      const rawProgress = Math.min(1, elapsedFadeMs / CROSSFADE_MS);
      const alpha = prevImg ? easeOutCubic(rawProgress) : 1;

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#070605';
      ctx.fillRect(0, 0, cw, ch);

      if (prevImg && alpha < 1) {
        drawFittedPhoto(ctx, prevImg, cw, ch);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#070605';
        ctx.fillRect(0, 0, cw, ch);
      }

      drawFittedPhoto(ctx, currentImg, cw, ch);
      ctx.globalAlpha = 1;

      if (rawProgress >= 1) {
        prevImg = null;
        needsRepaint = false;
      } else {
        needsRepaint = true;
      }
    };

    warmupWindow(0);
    const initialIdx = pickNextDecodedIdx();
    if (initialIdx !== null) {
      showIndex(initialIdx, startedAt);
      lastSwitchAt = startedAt;
    }
    paintCanvas(startedAt);

    const tick = (now: number) => {
      if (completed) return;

      const elapsedSec = (now - startedAt) / 1000;

      // Scroll credits smoothly from below the viewport to completely above over the locked song duration
      const paneH = rollPane.clientHeight || window.innerHeight;
      const trackH = track.scrollHeight || paneH * 2;
      const scrollProgress = Math.min(1, elapsedSec / totalRollDurationSec);
      const yOffset = paneH - scrollProgress * (paneH + trackH);
      track.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;

      // Advance left-pane photo on strict uniform intervals so every photo gets identical screen time
      if (photos.length > 0) {
        if (lastSwitchAt === null) {
          const firstIdx = pickNextDecodedIdx();
          if (firstIdx !== null) {
            showIndex(firstIdx, now);
            lastSwitchAt = now;
          }
        } else if (now - lastSwitchAt >= photoHoldMs) {
          const nextIdx = pickNextDecodedIdx();
          if (nextIdx !== null && nextIdx !== currentShownIdx) {
            showIndex(nextIdx, now);
          }
          lastSwitchAt =
            now - lastSwitchAt >= photoHoldMs * 2 ? now : lastSwitchAt + photoHoldMs;
        }
      }

      paintCanvas(now);

      const currentAudio = audioRef.current;
      const audioStillPlaying = Boolean(
        currentAudio && !currentAudio.paused && !currentAudio.ended
      );
      const maxGraceElapsed = totalRollDurationSec + END_PAUSE_SEC + 18;
      if (
        (elapsedSec >= totalRollDurationSec + END_PAUSE_SEC && !audioStillPlaying) ||
        elapsedSec >= maxGraceElapsed
      ) {
        completed = true;
        onDoneRef.current();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, audioRef, photos, songStartSec]);

  return (
    <section
      className={`screen credits-screen${active ? ' on' : ''}`}
      id="credits"
      aria-label="End credits"
    >
      <div ref={paneRef} className="credits-photo-pane" aria-hidden="true">
        <canvas ref={canvasRef} className="credits-photo-canvas" />
        <div className="credits-fade-mask" />
      </div>

      <div ref={rollPaneRef} className="credits-roll-pane">
        <div ref={trackRef} className="credits-track">
          <div className="credits-block credits-opener">
            <span className="credits-eyebrow">A Keepsake Film</span>
            <h2 className="credits-main-title">Until We Meet Again</h2>
            <p className="credits-sub">Batch of 2026</p>
          </div>

          <div className="credits-block">
            <span className="credits-role">Starring</span>
            <div className="credits-cast">
              <div className="credits-person">
                <strong>Prerna didiiiii</strong>
                <em>guchupuchuuuu</em>
              </div>
              <div className="credits-person">
                <strong>Prakrati didiiiii</strong>
                <em>sundariiii</em>
              </div>
              <div className="credits-person">
                <strong>Kalp bhaiyaaaa</strong>
                <em>first senior ever to make friend</em>
              </div>
              <div className="credits-person">
                <strong>Yashita didiiiii</strong>
                <em>bauni badmoshhhh</em>
              </div>
              <div className="credits-person">
                <strong>Sumitra didiiiii</strong>
                <em>Sumi</em>
              </div>
            </div>
          </div>

          <div className="credits-block">
            <span className="credits-role">Guided By</span>
            <ul className="credits-list">
              <li>Manoj Sir</li>
              <li>Poonam Ma’am</li>
              <li>Richa Ma’am</li>
              <li>Shanti Ma’am</li>
              <li>Ancy Ma’am</li>
            </ul>
          </div>

          <div className="credits-block">
            <span className="credits-role">Co-Starring &amp; Forever Friends</span>
            <ul className="credits-list">
              <li>Yogita &amp; Chitranshi</li>
              <li>Palak Bhadouriya</li>
              <li>Aastha Bhadauria</li>
              <li>Raj, Mohit, Vaishnavi &amp; Anuj</li>
              <li>Sneha &amp; 12th C</li>
              <li>The Anchoring Team</li>
            </ul>
          </div>

          <div className="credits-block">
            <span className="credits-role">The Juniors Who’ll Miss You Most</span>
            <ul className="credits-list">
              <li>Purvi</li>
              <li>Devendra</li>
              <li>Devansh</li>
              <li>Abhi</li>
            </ul>
          </div>

          <div className="credits-block">
            <span className="credits-role">Soundtrack</span>
            <ul className="credits-list">
              <li>Abhi Na Jao Chhodkar</li>
              <li className="credits-note">Sourendro &amp; Soumyojit</li>
            </ul>
          </div>

          <div className="credits-block">
            <span className="credits-role">Directed, Edited &amp; Made With Love By</span>
            <p className="credits-director">Abhi Sharma</p>
            <p className="credits-note">Grade 9-D</p>
          </div>

          <div className="credits-block credits-fin">
            <p className="credits-quote">“Some corridors never really go quiet.”</p>
            <span className="credits-sub">See you around, seniors.</span>
          </div>
        </div>
      </div>

      <button type="button" id="creditsBack" onClick={onDone}>
        back to everyone
      </button>
    </section>
  );
}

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

type CachedBitmap = HTMLCanvasElement | HTMLImageElement;

function drawFittedFrame(
  ctx: CanvasRenderingContext2D,
  frame: CachedBitmap,
  cw: number,
  ch: number,
  alpha: number
) {
  const sw = frame instanceof HTMLCanvasElement ? frame.width : frame.naturalWidth;
  const sh = frame instanceof HTMLCanvasElement ? frame.height : frame.naturalHeight;
  if (!sw || !sh) return;

  const scaleContain = Math.min(cw / sw, ch / sh);
  const scaleCover = Math.max(cw / sw, ch / sh);
  const useCover = scaleCover / scaleContain <= 1.42;
  const scale = useCover ? scaleCover : scaleContain;

  const dw = sw * scale;
  const dh = sh * scale;
  const dx = (cw - dw) * 0.38;
  const dy = useCover ? (ch - dh) * 0.35 : (ch - dh) * 0.5;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(frame, dx, dy, dw, dh);
  ctx.restore();
}

const DEFAULT_CREDITS_SONG_REMAINING_SEC = 144.6;
const CROSSFADE_SEC = 0.36;
const END_PAUSE_SEC = 1.6;
const MAX_BAKED_CACHE = 14;

export function MovieCredits({
  active,
  preload = false,
  photos,
  audioRef,
  songStartSec,
  onDone,
}: MovieCreditsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rollPaneRef = useRef<HTMLDivElement | null>(null);
  const imgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadedIndicesRef = useRef<number[]>([]);
  const bakedCacheRef = useRef<Map<number, CachedBitmap>>(new Map());
  const disposeLoaderRef = useRef<(() => void) | null>(null);
  const preloadStartedRef = useRef(false);
  const onDoneRef = useRef(onDone);

  onDoneRef.current = onDone;

  // Reset and clean up only when photos list changes or component unmounts
  useEffect(() => {
    preloadStartedRef.current = false;
    imgsRef.current = new Array(photos.length).fill(null);
    loadedIndicesRef.current = [];
    for (const bmp of bakedCacheRef.current.values()) {
      if (bmp instanceof HTMLCanvasElement) {
        bmp.width = 0;
        bmp.height = 0;
      }
    }
    bakedCacheRef.current.clear();

    return () => {
      disposeLoaderRef.current?.();
      disposeLoaderRef.current = null;
      for (const bmp of bakedCacheRef.current.values()) {
        if (bmp instanceof HTMLCanvasElement) {
          bmp.width = 0;
          bmp.height = 0;
        }
      }
      bakedCacheRef.current.clear();
    };
  }, [photos]);

  // Start ordered preloading once profile or credits opens; never cancel when preload -> active
  useEffect(() => {
    if ((!active && !preload) || preloadStartedRef.current) return;
    preloadStartedRef.current = true;

    disposeLoaderRef.current = startOrderedPhotoQueue(
      photos,
      (idx, img) => {
        imgsRef.current[idx] = img;
        loadedIndicesRef.current.push(idx);
      },
      5
    );
  }, [active, preload, photos]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    const track = trackRef.current;
    const rollPane = rollPaneRef.current;
    if (!canvas || !track || !rollPane) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let completed = false;
    const startedAt = performance.now();

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const maxSide = Math.min(
      1280,
      Math.max(840, Math.round(Math.max(window.innerWidth * 0.7, window.innerHeight) * dpr))
    );

    const getBakedFrame = (targetIdx: number): { frame: CachedBitmap; actualIdx: number } | null => {
      let actualIdx = targetIdx;
      let img = imgsRef.current[actualIdx];
      if (!img) {
        const loaded = loadedIndicesRef.current;
        if (loaded.length === 0) return null;
        actualIdx = loaded[targetIdx % loaded.length];
        img = imgsRef.current[actualIdx];
        if (!img) return null;
      }

      const cached = bakedCacheRef.current.get(actualIdx);
      if (cached) {
        // Refresh LRU order
        bakedCacheRef.current.delete(actualIdx);
        bakedCacheRef.current.set(actualIdx, cached);
        return { frame: cached, actualIdx };
      }

      const baked = bakeRotatedCanvas(img, maxSide, photos[actualIdx]?.rotateDeg);
      bakedCacheRef.current.set(actualIdx, baked);

      if (bakedCacheRef.current.size > MAX_BAKED_CACHE) {
        const oldestKey = bakedCacheRef.current.keys().next().value;
        if (oldestKey !== undefined) {
          const oldestVal = bakedCacheRef.current.get(oldestKey);
          if (oldestVal instanceof HTMLCanvasElement) {
            oldestVal.width = 0;
            oldestVal.height = 0;
          }
          bakedCacheRef.current.delete(oldestKey);
        }
      }

      return { frame: baked, actualIdx };
    };

    const getTotalSongRemainingSec = () => {
      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > songStartSec + 10) {
        return audio.duration - songStartSec;
      }
      return DEFAULT_CREDITS_SONG_REMAINING_SEC;
    };

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const tick = (now: number) => {
      if (completed) return;

      // Monotonic clock keeps scroll and crossfades buttery smooth even if audio buffers
      const elapsedSec = (now - startedAt) / 1000;
      const totalSongRemainingSec = getTotalSongRemainingSec();
      const totalRollDurationSec = Math.max(90, totalSongRemainingSec - END_PAUSE_SEC);
      const photoHoldSec =
        photos.length > 0 ? totalRollDurationSec / photos.length : 1.5;

      // Scroll credits smoothly from below the viewport to completely above over the full song
      const paneH = rollPane.clientHeight || window.innerHeight;
      const trackH = track.scrollHeight || paneH * 2;
      const scrollProgress = Math.min(1, elapsedSec / totalRollDurationSec);
      const yOffset = paneH - scrollProgress * (paneH + trackH);
      track.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;

      // Draw left-pane memory photo with smooth crossfade
      syncCanvasSize();
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.fillStyle = '#070605';
      ctx.fillRect(0, 0, cw, ch);

      const totalSteps = photos.length;
      if (totalSteps > 0) {
        const exactStep = Math.min(totalSteps - 0.001, Math.max(0, elapsedSec / photoHoldSec));
        const curIdx = Math.floor(exactStep) % totalSteps;
        const stepTime = elapsedSec - curIdx * photoHoldSec;
        const prevIdx = (curIdx - 1 + totalSteps) % totalSteps;

        const curPicked = getBakedFrame(curIdx);
        const prevPicked = getBakedFrame(prevIdx);

        if (
          curIdx > 0 &&
          stepTime < CROSSFADE_SEC &&
          prevPicked &&
          curPicked &&
          prevPicked.actualIdx !== curPicked.actualIdx
        ) {
          const t = stepTime / CROSSFADE_SEC;
          drawFittedFrame(ctx, prevPicked.frame, cw, ch, 1 - t);
          drawFittedFrame(ctx, curPicked.frame, cw, ch, t);
        } else if (curPicked) {
          drawFittedFrame(ctx, curPicked.frame, cw, ch, 1);
        } else if (prevPicked) {
          drawFittedFrame(ctx, prevPicked.frame, cw, ch, 1);
        }
      }

      const audio = audioRef.current;
      const audioStillPlaying = Boolean(audio && !audio.paused && !audio.ended);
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
      <div className="credits-photo-pane" aria-hidden="true">
        <canvas ref={canvasRef} className="credits-canvas" />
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
            </div>
          </div>

          <div className="credits-block">
            <span className="credits-role">Guided By</span>
            <ul className="credits-list">
              <li>Manoj Sir</li>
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

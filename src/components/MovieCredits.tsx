import { RefObject, SyntheticEvent, useEffect, useRef, useState } from 'react';
import { MemoryPhoto } from '../data/photos';
import { RotatedImg, preloadRotatedUrl } from './RotatedImg';

interface MovieCreditsProps {
  active: boolean;
  preload?: boolean;
  photos: MemoryPhoto[];
  audioRef: RefObject<HTMLAudioElement | null>;
  songStartSec: number;
  onDone: () => void;
}

const DEFAULT_CREDITS_SONG_REMAINING_SEC = 127.5;
const END_PAUSE_SEC = 1.6;

interface SlotState {
  slots: [number, number];
  activeSlot: 0 | 1;
}

export function MovieCredits({
  active,
  preload = false,
  photos,
  audioRef,
  songStartSec,
  onDone,
}: MovieCreditsProps) {
  const paneRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rollPaneRef = useRef<HTMLDivElement | null>(null);
  const prefetchedRef = useRef<Set<string>>(new Set());
  const onDoneRef = useRef(onDone);

  const [slotState, setSlotState] = useState<SlotState>({
    slots: [0, photos.length > 1 ? 1 : 0],
    activeSlot: 0,
  });
  const [fitModes, setFitModes] = useState<Record<number, 'cover' | 'contain'>>({});

  onDoneRef.current = onDone;

  // Prefetch a sliding window of upcoming photos (plus rotated blob URLs) without flooding network
  useEffect(() => {
    if ((!active && !preload) || photos.length === 0) return;

    const currentIdx = slotState.slots[slotState.activeSlot];
    const start = active ? currentIdx : 0;
    const ahead = active ? 5 : 6;

    for (let offset = 0; offset < ahead; offset++) {
      const photo = photos[(start + offset) % photos.length];
      if (!photo) continue;
      const key = `${photo.rotateDeg ?? 0}:${photo.src}`;
      if (prefetchedRef.current.has(key)) continue;
      prefetchedRef.current.add(key);

      if (photo.rotateDeg) {
        void preloadRotatedUrl(photo.src, photo.rotateDeg);
      } else {
        const img = new Image();
        img.src = photo.src;
      }
    }
  }, [active, preload, photos, slotState]);

  // Reset slots cleanly whenever credits open or close
  useEffect(() => {
    if (!active) {
      setSlotState({
        slots: [0, photos.length > 1 ? 1 : 0],
        activeSlot: 0,
      });
      return;
    }

    const track = trackRef.current;
    const rollPane = rollPaneRef.current;
    if (!track || !rollPane) return;

    let rafId = 0;
    let completed = false;
    let lastPhotoIdx = 0;
    const startedAt = performance.now();

    const getTotalSongRemainingSec = () => {
      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > songStartSec + 10) {
        return audio.duration - songStartSec;
      }
      return DEFAULT_CREDITS_SONG_REMAINING_SEC;
    };

    const tick = (now: number) => {
      if (completed) return;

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

      // Advance left-pane photo index on step boundaries
      if (photos.length > 0) {
        const exactStep = Math.min(photos.length - 0.001, Math.max(0, elapsedSec / photoHoldSec));
        const nextIdx = Math.floor(exactStep) % photos.length;
        if (nextIdx !== lastPhotoIdx) {
          lastPhotoIdx = nextIdx;
          setSlotState((prev) => {
            const nextSlot: 0 | 1 = prev.activeSlot === 0 ? 1 : 0;
            const nextSlots: [number, number] = [...prev.slots] as [number, number];
            nextSlots[nextSlot] = nextIdx;
            return { slots: nextSlots, activeSlot: nextSlot };
          });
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

  const handlePhotoLoad = (photoIdx: number, e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const pane = paneRef.current;
    if (!nw || !nh || !pane) return;

    const pw = pane.clientWidth || window.innerWidth * 0.62;
    const ph = pane.clientHeight || window.innerHeight;
    const imgRatio = nw / nh;
    const paneRatio = pw / ph;
    const ratioDiff = Math.max(imgRatio / paneRatio, paneRatio / imgRatio);
    const mode: 'cover' | 'contain' = ratioDiff <= 1.45 ? 'cover' : 'contain';

    setFitModes((prev) => (prev[photoIdx] === mode ? prev : { ...prev, [photoIdx]: mode }));
  };

  return (
    <section
      className={`screen credits-screen${active ? ' on' : ''}`}
      id="credits"
      aria-label="End credits"
    >
      <div ref={paneRef} className="credits-photo-pane" aria-hidden="true">
        {active &&
          photos.length > 0 &&
          ([0, 1] as const).map((slotNum) => {
            const photoIdx = slotState.slots[slotNum];
            const photo = photos[photoIdx];
            if (!photo) return null;
            const isActiveSlot = slotState.activeSlot === slotNum;
            const fitMode = fitModes[photoIdx] ?? 'cover';

            return (
              <RotatedImg
                key={`credit-slot-${slotNum}`}
                src={photo.src}
                alt={photo.alt}
                rotateDeg={photo.rotateDeg}
                className={`credits-photo-img credits-photo-${fitMode}${isActiveSlot ? ' is-visible' : ''}`}
                referrerPolicy="no-referrer"
                onLoad={(e) => handlePhotoLoad(photoIdx, e)}
              />
            );
          })}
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

import { KeyboardEvent as ReactKeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { FlashbackCanvas } from './components/FlashbackCanvas';
import { GrainCanvas } from './components/GrainCanvas';
import { KalpProfile } from './components/KalpProfile';
import { MovieCredits } from './components/MovieCredits';
import { PrakratiProfile } from './components/PrakratiProfile';
import { PrernaProfile } from './components/PrernaProfile';
import { RotatedImg } from './components/RotatedImg';
import { SumitraProfile } from './components/SumitraProfile';
import { YashitaProfile } from './components/YashitaProfile';
import { ALL_CREDIT_PHOTOS, FLASHBACK_PHOTOS } from './data/photos';
import {
  PROFILES,
  ProfileMeta,
  ScreenId,
  UNIVERSAL_PASSWORD_HASH,
  UNIVERSAL_PASSWORD_LEN,
  sha256Hex,
} from './data/profiles';

const INTRO_VIDEOS = [
  { id: 'vid', src: '/media/intro.mp4' },
  {
    id: 'vid2',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-07_at_6.40.24_PM__1__15ba82e8.mp4',
  },
  {
    id: 'vid3',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-07_at_6.40.24_PM_c6d49344.mp4',
  },
  {
    id: 'vid4',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-07_at_6.40.23_PM_a1d2a03b.mp4',
  },
  {
    id: 'vid5',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-07_at_6.40.21_PM_31982127.mp4',
  },
  {
    id: 'vid6',
    src: '/assets/aistudio/WhatsApp_Video_2026-12-07_at_6.40.20_PM_ffa36016.mp4',
  },
] as const;

const FLASHBACK_STEP = INTRO_VIDEOS.length;

const FLASHBACK_SONG_SRC =
  '/assets/aistudio/Ishq_Naina_tere_full_Cover_song.._Rb.10-Mysterious_3d79b623.mp3';
const FLASHBACK_SONG_START_SEC = 55;
const CREDITS_SONG_SRC =
  '/assets/aistudio/credits_abhi_na_jao_chhodkar.mp3';
const CREDITS_SONG_START_SEC = 0;
const AMBIENT_SONG_SRC =
  '/assets/aistudio/Barsaat_-_Banjaare__Official_Video__e7e39e4f.mp3';
const AMBIENT_SONG_VOLUME = 0.365;
const FLASHBACK_DURATION_SEC = 30;
const FLASHBACK_FRAME_SEC = 0.16; // 160ms per photo (strictly under 0.2s)

function isAmbientScreen(s: ScreenId): boolean {
  return (
    s === 'start' ||
    s === 'profiles' ||
    s === 'prof' ||
    s === 'prof2' ||
    s === 'prof3' ||
    s === 'prof4' ||
    s === 'prof5'
  );
}

function formatRecTime(prefix: string, totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${prefix} ${mm}:${ss}`;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('start');
  const [videoStep, setVideoStep] = useState<number>(0);
  const [timecode, setTimecode] = useState('REC 00:00');
  const [selectedProfile, setSelectedProfile] = useState<ProfileMeta | null>(null);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [lightbox, setLightbox] = useState<{
    src: string;
    alt: string;
    rotateDeg?: 90 | -90 | 180;
  } | null>(null);

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const flashbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const creditsAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgSavedTimeRef = useRef(0);
  const bgUnlockedRef = useRef(false);
  const pwInputRef = useRef<HTMLInputElement | null>(null);
  const introDoneRef = useRef(false);
  const videoStepRef = useRef<number>(0);
  const screenRef = useRef<ScreenId>('start');
  screenRef.current = screen;

  const hasOtherAudioPlaying = useCallback(() => {
    const currentScreen = screenRef.current;
    if (currentScreen === 'intro' || currentScreen === 'credits') {
      return true;
    }
    for (const v of videoRefs.current) {
      if (v && !v.paused && !v.ended) return true;
    }
    const fb = flashbackAudioRef.current;
    if (fb && !fb.paused && !fb.ended) return true;
    const cr = creditsAudioRef.current;
    if (cr && !cr.paused && !cr.ended) return true;
    return false;
  }, []);

  const pauseAmbientAudio = useCallback(() => {
    const bg = bgAudioRef.current;
    if (!bg) return;
    try {
      if (!bg.paused && !bg.muted) {
        bgSavedTimeRef.current = bg.currentTime;
      }
      bg.pause();
      if (bg.readyState >= 1 && Math.abs(bg.currentTime - bgSavedTimeRef.current) > 0.25) {
        bg.currentTime = bgSavedTimeRef.current;
      }
    } catch {
      // ignore ambient pause errors
    }
  }, []);

  const syncAmbientAudio = useCallback(() => {
    const bg = bgAudioRef.current;
    if (!bg) return;

    if (!isAmbientScreen(screenRef.current) || hasOtherAudioPlaying()) {
      pauseAmbientAudio();
      return;
    }

    try {
      bg.loop = true;
      bg.muted = false;
      bg.volume = AMBIENT_SONG_VOLUME;

      const saved = bgSavedTimeRef.current;
      if (bg.readyState >= 1 && Math.abs(bg.currentTime - saved) > 0.25) {
        bg.currentTime = saved;
      }

      if (bg.paused) {
        bg.play()
          .then(() => {
            bgUnlockedRef.current = true;
            if (!isAmbientScreen(screenRef.current) || hasOtherAudioPlaying()) {
              pauseAmbientAudio();
              return;
            }
            bg.muted = false;
            bg.volume = AMBIENT_SONG_VOLUME;
            const target = bgSavedTimeRef.current;
            if (bg.readyState >= 1 && Math.abs(bg.currentTime - target) > 0.35) {
              bg.currentTime = target;
            }
          })
          .catch(() => {
            // Browser blocked autoplay before user interaction; interaction fallback will resume
          });
      }
    } catch {
      // ignore ambient playback errors
    }
  }, [hasOtherAudioPlaying, pauseAmbientAudio]);

  const pauseAllMedia = useCallback(() => {
    pauseAmbientAudio();
    for (const v of videoRefs.current) {
      if (v) {
        try {
          v.loop = false;
          v.volume = 1;
          v.pause();
        } catch {
          // ignore pause errors
        }
      }
    }
    const audio = flashbackAudioRef.current;
    if (audio) {
      try {
        audio.pause();
        if (audio.readyState >= 1) {
          audio.currentTime = FLASHBACK_SONG_START_SEC;
        }
      } catch {
        // ignore audio pause errors
      }
    }
    const creditsAudio = creditsAudioRef.current;
    if (creditsAudio) {
      try {
        creditsAudio.pause();
        if (creditsAudio.readyState >= 1) {
          creditsAudio.currentTime = CREDITS_SONG_START_SEC;
        }
      } catch {
        // ignore audio pause errors
      }
    }
  }, [pauseAmbientAudio]);

  const endIntro = useCallback(() => {
    if (introDoneRef.current) return;
    introDoneRef.current = true;
    pauseAllMedia();
    screenRef.current = 'profiles';
    setScreen('profiles');
  }, [pauseAllMedia]);

  const openCredits = useCallback(() => {
    pauseAllMedia();
    screenRef.current = 'credits';
    setScreen('credits');
    const creditsAudio = creditsAudioRef.current;
    if (creditsAudio) {
      try {
        creditsAudio.muted = false;
        creditsAudio.volume = 0.9;
        if (creditsAudio.readyState >= 1) {
          creditsAudio.currentTime = CREDITS_SONG_START_SEC;
        }
        creditsAudio
          .play()
          .then(() => {
            if (screenRef.current !== 'credits') {
              creditsAudio.pause();
              return;
            }
            if (
              creditsAudio.readyState >= 1 &&
              creditsAudio.currentTime < CREDITS_SONG_START_SEC - 1
            ) {
              creditsAudio.currentTime = CREDITS_SONG_START_SEC;
            }
          })
          .catch(() => {});
      } catch {
        // ignore audio playback errors
      }
    }
  }, [pauseAllMedia]);

  const closeCredits = useCallback(() => {
    pauseAllMedia();
    screenRef.current = 'profiles';
    setScreen('profiles');
  }, [pauseAllMedia]);

  const handleFlashbackSecond = useCallback((songSec: number) => {
    setTimecode(formatRecTime('FLASHBACK', songSec));
  }, []);

  const startFlashback = useCallback(() => {
    if (introDoneRef.current) return;
    videoStepRef.current = FLASHBACK_STEP;
    setVideoStep(FLASHBACK_STEP);
    setTimecode(formatRecTime('FLASHBACK', FLASHBACK_SONG_START_SEC));

    // Run all opening video soundtracks simultaneously in the background
    for (const v of videoRefs.current) {
      if (v) {
        try {
          v.muted = false;
          v.loop = true;
          v.volume = 0.14;
          if (v.readyState >= 1) {
            v.currentTime = 0;
          }
          v.play()
            .then(() => {
              if (introDoneRef.current || videoStepRef.current !== FLASHBACK_STEP) {
                v.pause();
              }
            })
            .catch(() => {});
        } catch {
          // ignore background video audio errors
        }
      }
    }

    // Play the cover song from 0:55
    const audio = flashbackAudioRef.current;
    if (audio) {
      try {
        audio.muted = false;
        audio.volume = 0.95;
        if (audio.readyState >= 1) {
          audio.currentTime = FLASHBACK_SONG_START_SEC;
        }
        audio
          .play()
          .then(() => {
            if (introDoneRef.current || videoStepRef.current !== FLASHBACK_STEP) {
              audio.pause();
              return;
            }
            if (
              audio.readyState >= 1 &&
              audio.currentTime < FLASHBACK_SONG_START_SEC - 1
            ) {
              audio.currentTime = FLASHBACK_SONG_START_SEC;
            }
          })
          .catch(() => {});
      } catch {
        // ignore song playback errors
      }
    }
  }, []);

  const playVideoStep = useCallback(
    (step: number) => {
      if (introDoneRef.current) return;
      if (step >= FLASHBACK_STEP) {
        startFlashback();
        return;
      }

      pauseAllMedia();
      videoStepRef.current = step;
      setVideoStep(step);
      setTimecode('REC 00:00');

      const v = videoRefs.current[step];
      if (!v) {
        playVideoStep(step + 1);
        return;
      }

      v.muted = false;
      v.loop = false;
      v.volume = 1;
      if (v.readyState >= 1 && v.currentTime > 0) {
        v.currentTime = 0;
      }

      v.play().catch((e: unknown) => {
        const errName = (e as { name?: string })?.name;
        if (errName === 'AbortError' || videoStepRef.current !== step || introDoneRef.current) {
          return;
        }
        if (errName === 'NotAllowedError') {
          v.muted = true;
          v.play().catch(() => {
            if (videoStepRef.current === step && !introDoneRef.current) {
              playVideoStep(step + 1);
            }
          });
          return;
        }
        playVideoStep(step + 1);
      });
    },
    [pauseAllMedia, startFlashback]
  );

  const handlePlay = () => {
    introDoneRef.current = false;
    screenRef.current = 'intro';
    setScreen('intro');
    playVideoStep(0);

    // Unlock secondary videos and flashback song inside the user's Play gesture
    for (let idx = 1; idx < INTRO_VIDEOS.length; idx++) {
      const v = videoRefs.current[idx];
      if (!v) continue;
      v.muted = true;
      v.play()
        .then(() => {
          if (videoStepRef.current !== idx && videoStepRef.current !== FLASHBACK_STEP) {
            v.pause();
            if (v.readyState >= 1) v.currentTime = 0;
            v.muted = false;
          }
        })
        .catch(() => {});
    }

    const audio = flashbackAudioRef.current;
    if (audio) {
      audio.muted = true;
      audio
        .play()
        .then(() => {
          if (videoStepRef.current !== FLASHBACK_STEP) {
            audio.pause();
            if (audio.readyState >= 1) {
              audio.currentTime = FLASHBACK_SONG_START_SEC;
            }
            audio.muted = false;
          }
        })
        .catch(() => {});
    }

    const bgAudio = bgAudioRef.current;
    if (bgAudio && !bgUnlockedRef.current) {
      bgAudio.muted = true;
      bgAudio
        .play()
        .then(() => {
          bgUnlockedRef.current = true;
          if (!isAmbientScreen(screenRef.current)) {
            bgAudio.pause();
            if (bgAudio.readyState >= 1) {
              bgAudio.currentTime = bgSavedTimeRef.current;
            }
            bgAudio.muted = false;
            bgAudio.volume = AMBIENT_SONG_VOLUME;
          } else {
            syncAmbientAudio();
          }
        })
        .catch(() => {});
    }
  };

  const handleNextVideoAction = () => {
    if (videoStep < FLASHBACK_STEP) {
      playVideoStep(videoStep + 1);
    } else {
      endIntro();
    }
  };

  const handleTimeUpdate = (targetStep: number) => {
    if (videoStepRef.current !== targetStep) return;
    const v = videoRefs.current[targetStep];
    if (!v) return;
    setTimecode(formatRecTime('REC', v.currentTime));
  };

  const openGate = (profile: ProfileMeta) => {
    setSelectedProfile(profile);
    setPw('');
    setErr('');
    window.setTimeout(() => {
      pwInputRef.current?.focus();
    }, 50);
  };

  const closeGate = () => {
    setSelectedProfile(null);
    setPw('');
    setErr('');
  };

  const verifyPassword = async (rawValue: string, forceCheck = false) => {
    const trimmed = rawValue.trim();
    if (!selectedProfile || trimmed.length === 0) return;

    const allowUniversal = selectedProfile.allowUniversal !== false;
    const isLettersOnly = /^[A-Za-z ]+$/.test(rawValue);
    const minNeeded =
      allowUniversal && isLettersOnly
        ? selectedProfile.inputMode === 'text'
          ? Math.min(selectedProfile.len, UNIVERSAL_PASSWORD_LEN)
          : UNIVERSAL_PASSWORD_LEN
        : selectedProfile.len;

    if (!forceCheck && trimmed.length < minNeeded) return;

    const digest = await sha256Hex(trimmed);
    const isProfileMatch =
      trimmed.length >= selectedProfile.len && digest === selectedProfile.hash;
    const isUniversalMatch = allowUniversal && digest === UNIVERSAL_PASSWORD_HASH;

    if (isProfileMatch || isUniversalMatch) {
      const targetScreen = selectedProfile.screen;
      setSelectedProfile(null);
      setPw('');
      setErr('');
      setScreen(targetScreen);
    } else {
      const maxWaitLen =
        allowUniversal && isLettersOnly
          ? Math.max(selectedProfile.inputMode === 'text' ? selectedProfile.len : 0, UNIVERSAL_PASSWORD_LEN)
          : selectedProfile.len;
      if (forceCheck || trimmed.length >= maxWaitLen) {
        setErr('Not quite. Try again.');
        setPw('');
      }
    }
  };

  const handlePasswordChange = async (value: string) => {
    setPw(value);
    if (err) setErr('');
    await verifyPassword(value, false);
  };

  const handlePasswordKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void verifyPassword(pw, true);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) {
          setLightbox(null);
        } else if (selectedProfile) {
          closeGate();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, selectedProfile]);

  useEffect(() => {
    syncAmbientAudio();
  }, [screen, syncAmbientAudio]);

  useEffect(() => {
    if (!isAmbientScreen(screen)) return;

    const resumeOnInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('#playBtn')) return;
      const bg = bgAudioRef.current;
      if (bg && bg.paused) {
        syncAmbientAudio();
      }
    };

    window.addEventListener('pointerdown', resumeOnInteraction, { passive: true });
    window.addEventListener('keydown', resumeOnInteraction);
    return () => {
      window.removeEventListener('pointerdown', resumeOnInteraction);
      window.removeEventListener('keydown', resumeOnInteraction);
    };
  }, [screen, syncAmbientAudio]);

  useEffect(() => {
    return () => {
      pauseAllMedia();
    };
  }, [pauseAllMedia]);

  return (
    <>
      <GrainCanvas />
      <div className="vig" />

      <section className={`screen${screen === 'start' ? ' on' : ''}`} id="start">
        <button type="button" className="play" id="playBtn" aria-label="Play" onClick={handlePlay}>
          <svg viewBox="0 0 24 24">
            <path d="M5 3l15 9-15 9z" />
          </svg>
        </button>
        <p className="hint">press play, with sound on</p>
      </section>

      <section
        className={`screen${screen === 'intro' ? ' on' : ''}`}
        id="intro"
        aria-label="Opening film"
      >
        {INTRO_VIDEOS.map((vid, idx) => (
          <video
            key={vid.id}
            ref={(el) => {
              videoRefs.current[idx] = el;
            }}
            id={vid.id}
            className={
              videoStep === idx
                ? 'vid-active'
                : videoStep === FLASHBACK_STEP
                  ? 'vid-audio-only'
                  : 'vid-hidden'
            }
            src={vid.src}
            playsInline
            preload={
              screen === 'intro'
                ? idx <= videoStep + 1 || videoStep === FLASHBACK_STEP
                  ? 'auto'
                  : 'metadata'
                : idx === 0
                  ? 'metadata'
                  : 'none'
            }
            onTimeUpdate={() => handleTimeUpdate(idx)}
            onEnded={() => {
              if (videoStepRef.current === idx) playVideoStep(idx + 1);
            }}
            onError={() => {
              if (screen === 'intro' && videoStepRef.current === idx) playVideoStep(idx + 1);
            }}
          />
        ))}
        <audio
          ref={flashbackAudioRef}
          src={FLASHBACK_SONG_SRC}
          preload={screen === 'intro' ? 'auto' : 'none'}
          onLoadedMetadata={(e) => {
            const audio = e.currentTarget;
            if (audio.currentTime < FLASHBACK_SONG_START_SEC - 1) {
              audio.currentTime = FLASHBACK_SONG_START_SEC;
            }
          }}
          onEnded={() => {
            if (videoStepRef.current === FLASHBACK_STEP) endIntro();
          }}
        />

        <FlashbackCanvas
          active={screen === 'intro' && videoStep === FLASHBACK_STEP}
          preload={screen === 'intro'}
          photos={FLASHBACK_PHOTOS}
          audioRef={flashbackAudioRef}
          songStartSec={FLASHBACK_SONG_START_SEC}
          durationSec={FLASHBACK_DURATION_SEC}
          frameSec={FLASHBACK_FRAME_SEC}
          onSecondChange={handleFlashbackSecond}
          onComplete={endIntro}
        />

        {videoStep !== FLASHBACK_STEP && <div className="flick" />}
        <div id="tc">
          <i />
          <span id="tcT">{timecode}</span>
        </div>
        <button type="button" id="skip" onClick={handleNextVideoAction}>
          next
        </button>
      </section>

      <section className={`screen${screen === 'profiles' ? ' on' : ''}`} id="profiles">
        <h1>Batch of 2026</h1>
        <p className="sub">Pick your name. There’s something waiting for you.</p>
        <div className="grid">
          {PROFILES.map((profile) => (
            <button
              key={profile.id}
              type="button"
              className="p"
              id={profile.id}
              onClick={() => openGate(profile)}
            >
              <div className={`pol ${profile.rotationClass}`}>
                <img
                  className={profile.imgPositionClass}
                  src={profile.avatar}
                  alt={profile.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="n">{profile.name}</span>
            </button>
          ))}
          <button type="button" className="p" disabled>
            <div className="pol r-2">?</div>
            <span className="n">someone’s next…</span>
          </button>
        </div>
        <footer className="profiles-footer">
          made with love by abhi sharma from grade 9-D
        </footer>
      </section>

      <div
        id="gate"
        className={selectedProfile ? 'on' : ''}
        role="dialog"
        aria-modal="true"
        aria-label="Enter your code"
      >
        <div className="box">
          <h3 id="gateT">
            {selectedProfile
              ? `This one’s only for you, ${selectedProfile.name}.`
              : 'This one’s only for you.'}
          </h3>
          <p>Enter your secret code.</p>
          <input
            ref={pwInputRef}
            id="pw"
            className={
              selectedProfile?.inputMode === 'text' || /[A-Za-z ]/.test(pw)
                ? 'pw-text'
                : undefined
            }
            type="password"
            inputMode="text"
            autoComplete="off"
            aria-label="Your code"
            value={pw}
            onChange={(e) => void handlePasswordChange(e.target.value)}
            onKeyDown={handlePasswordKeyDown}
          />
          <div id="err" aria-live="polite">
            {err}
          </div>
          <button type="button" className="lnk" id="gateBack" onClick={closeGate}>
            This isn’t mine, go back
          </button>
        </div>
      </div>

      {screen === 'prof' && (
        <PrernaProfile
          active
          onOpenLightbox={(src, alt, rotateDeg) => setLightbox({ src, alt, rotateDeg })}
          onNext={openCredits}
        />
      )}
      {screen === 'prof2' && (
        <PrakratiProfile
          active
          onOpenLightbox={(src, alt, rotateDeg) => setLightbox({ src, alt, rotateDeg })}
          onNext={openCredits}
        />
      )}
      {screen === 'prof3' && (
        <KalpProfile
          active
          onOpenLightbox={(src, alt, rotateDeg) => setLightbox({ src, alt, rotateDeg })}
          onNext={openCredits}
        />
      )}
      {screen === 'prof4' && (
        <YashitaProfile
          active
          onOpenLightbox={(src, alt, rotateDeg) => setLightbox({ src, alt, rotateDeg })}
          onNext={openCredits}
        />
      )}
      {screen === 'prof5' && (
        <SumitraProfile
          active
          onOpenLightbox={(src, alt, rotateDeg) => setLightbox({ src, alt, rotateDeg })}
          onNext={openCredits}
        />
      )}

      <audio
        ref={creditsAudioRef}
        src={CREDITS_SONG_SRC}
        preload={
          screen === 'prof' ||
          screen === 'prof2' ||
          screen === 'prof3' ||
          screen === 'prof4' ||
          screen === 'prof5' ||
          screen === 'credits'
            ? 'auto'
            : 'none'
        }
        onLoadedMetadata={(e) => {
          const audio = e.currentTarget;
          if (audio.currentTime < CREDITS_SONG_START_SEC - 1) {
            audio.currentTime = CREDITS_SONG_START_SEC;
          }
        }}
      />

      <audio
        ref={bgAudioRef}
        src={AMBIENT_SONG_SRC}
        loop
        preload="auto"
        onLoadedMetadata={(e) => {
          const audio = e.currentTarget;
          audio.volume = AMBIENT_SONG_VOLUME;
          const saved = bgSavedTimeRef.current;
          if (saved > 0 && Math.abs(audio.currentTime - saved) > 0.25) {
            audio.currentTime = saved;
          }
        }}
        onCanPlay={() => {
          const bg = bgAudioRef.current;
          if (bg && bg.paused && isAmbientScreen(screenRef.current) && !hasOtherAudioPlaying()) {
            syncAmbientAudio();
          }
        }}
        onTimeUpdate={(e) => {
          const audio = e.currentTarget;
          if (!audio.paused && !audio.muted && isAmbientScreen(screenRef.current)) {
            bgSavedTimeRef.current = audio.currentTime;
          }
        }}
      />

      <MovieCredits
        active={screen === 'credits'}
        preload={
          screen === 'profiles' ||
          screen === 'prof' ||
          screen === 'prof2' ||
          screen === 'prof3' ||
          screen === 'prof4' ||
          screen === 'prof5'
        }
        photos={ALL_CREDIT_PHOTOS}
        audioRef={creditsAudioRef}
        songStartSec={CREDITS_SONG_START_SEC}
        onDone={closeCredits}
      />

      <div
        id="lb"
        className={lightbox ? 'on' : ''}
        onClick={() => setLightbox(null)}
      >
        {lightbox && (
          <RotatedImg
            src={lightbox.src}
            alt={lightbox.alt}
            rotateDeg={lightbox.rotateDeg}
            referrerPolicy="no-referrer"
          />
        )}
      </div>
    </>
  );
}

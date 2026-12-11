import { useEffect, useRef } from 'react';
import { RotatedImg } from './RotatedImg';

interface ProfileProps {
  active: boolean;
  onOpenLightbox: (src: string, alt: string, rotateDeg?: 90 | -90 | 180) => void;
  onNext: () => void;
}

export function SumitraProfile({ active, onOpenLightbox, onNext }: ProfileProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (active && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [active]);

  return (
    <section
      ref={sectionRef}
      className={`screen prof-screen${active ? ' on' : ''}`}
      id="prof5"
    >
      <div className="wrap">
        <header className="hero">
          <figure className="pol">
            <img
              className="obj-22"
              src="/assets/aistudio/Snapchat-649478981_-_Sumitra_Bhadouriya_66e85174.jpeg"
              alt="Sumitra smiling in her school uniform with green ribbons"
              referrerPolicy="no-referrer"
            />
          </figure>
          <h2>Hi, Sumitra didiiiii.</h2>
          <p className="sm">
            Sumi — or “bhess” when your friends are teasing — I made this for you.
          </p>
          <p className="hw">
            Enigmatic. Ethereal. Sentimental.
            <br />
            Three words, and somehow every one of them fits.
          </p>
          <span className="stamp">Is bar sab sahi hoga 🥀😔</span>
          <p className="sm sm-stamp">your catchphrase — and honestly, it really will be</p>
        </header>

        <section className="ch">
          <h3>Behind the lemon tree</h3>
          <p>
            From your very first uniform back in nursery all the way to the Commerce stream and
            Eco periods, you grew up right inside these walls. Even after the swings disappeared,
            your spot stayed the same.
          </p>
          <div className="q">
            “Behind the lemon tree, before there used to be swings—but now there’s no swings, yet I
            used to sit there.”
          </div>
          <p>
            One day someone else will walk past that lemon tree, and they won’t know how many quiet
            afternoons and whole chapters of your school life lived right there.
          </p>
          <div className="pics">
            <figure className="ph w-230 r-n2">
              <img
                src="/assets/aistudio/IMG_20250711_170118_423_-_Sumitra_Bhadouriya_bbefa7d3.jpeg"
                alt="Sumitra as a little child in her school uniform"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_20250711_170118_423_-_Sumitra_Bhadouriya_bbefa7d3.jpeg',
                    'Sumitra as a little child in her school uniform'
                  )
                }
              />
              <figcaption>where it all started</figcaption>
            </figure>
            <figure className="ph w-260 r-1-5">
              <img
                src="/assets/aistudio/IMG_3513_-_Sumitra_Bhadouriya_c1647510.jpeg"
                alt="Sumitra wearing her yellow Discipline Captain sash"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_3513_-_Sumitra_Bhadouriya_c1647510.jpeg',
                    'Sumitra wearing her yellow Discipline Captain sash'
                  )
                }
              />
              <figcaption>discipline captain, sash on</figcaption>
            </figure>
            <figure className="ph w-360 r-n1">
              <img
                src="/assets/aistudio/IMG-20251114-WA0014_-_Sumitra_Bhadouriya_13f727f4.jpeg"
                alt="Sumitra receiving a certificate on Children’s Day stage"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG-20251114-WA0014_-_Sumitra_Bhadouriya_13f727f4.jpeg',
                    'Sumitra receiving a certificate on Children’s Day stage'
                  )
                }
              />
              <figcaption>Children’s Day on stage</figcaption>
            </figure>
            <figure className="ph w-380 r-2">
              <img
                src="/assets/aistudio/a826f58d-8fdd-42bf-b269-f794f9e9a069_-_Sumitra_Bhadouriya_803067f2.jpeg"
                alt="Sumitra with friends and teachers around a corridor rangoli"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/a826f58d-8fdd-42bf-b269-f794f9e9a069_-_Sumitra_Bhadouriya_803067f2.jpeg',
                    'Sumitra with friends and teachers around a corridor rangoli'
                  )
                }
              />
              <figcaption>corridor rangoli, full squad</figcaption>
            </figure>
          </div>
        </section>

        <section className="big">
          <span>What will you miss the most?</span>
          <em>The time and memories.</em>
          <span>Everything you built in this school—and the corridors won’t forget it either.</span>
        </section>

        <section className="ch">
          <h3>Class 11th farewell rehearsal days</h3>
          <p>
            If you could live just one chapter again, you didn’t hesitate—you’d go straight back to
            Class 11th farewell rehearsals, the whole class running through dances and skits for the
            seniors before you.
          </p>
          <div className="q">
            “When whole class do rehearsal for any dance, skit and the best one when we give farewell
            to our seniors—that period of time was so memorable, in one word I will say my class
            11th journey.”
          </div>
          <p>
            And nobody is letting you forget the funniest part of it all—<strong>When Raj dance 😭👈🏻</strong>.
          </p>
          <div className="pics">
            <figure className="ph w-320 r-n1-5">
              <img
                src="/assets/aistudio/IMG_3514_-_Sumitra_Bhadouriya_6092315d.jpeg"
                alt="Three frames of Sumitra and friends in house t-shirts"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_3514_-_Sumitra_Bhadouriya_6092315d.jpeg',
                    'Three frames of Sumitra and friends in house t-shirts'
                  )
                }
              />
              <figcaption>three frames, house t-shirts</figcaption>
            </figure>
            <figure className="ph w-340 r-2">
              <RotatedImg
                src="/assets/aistudio/Snapchat-1283126138_-_Sumitra_Bhadouriya_24a6fe51.jpeg"
                alt="Girls smiling together in green school uniforms"
                rotateDeg={-90}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/Snapchat-1283126138_-_Sumitra_Bhadouriya_24a6fe51.jpeg',
                    'Girls smiling together in green school uniforms',
                    -90
                  )
                }
              />
              <figcaption>green ribbons, packed frame</figcaption>
            </figure>
            <figure className="ph w-360 r-n1">
              <img
                src="/assets/aistudio/IMG_3488_-_Sumitra_Bhadouriya_e49aa4e7.jpeg"
                alt="Five friends gathered under a school tree"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_3488_-_Sumitra_Bhadouriya_e49aa4e7.jpeg',
                    'Five friends gathered under a school tree'
                  )
                }
              />
              <figcaption>under the school tree</figcaption>
            </figure>
            <figure className="ph w-380 r-1-5">
              <RotatedImg
                src="/assets/aistudio/Snapchat-262317903_-_Sumitra_Bhadouriya_0c0a6c22.jpeg"
                alt="Students dressed in traditional sarees and attire with a teacher"
                rotateDeg={90}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/Snapchat-262317903_-_Sumitra_Bhadouriya_0c0a6c22.jpeg',
                    'Students dressed in traditional sarees and attire with a teacher',
                    90
                  )
                }
              />
              <figcaption>sarees and celebration</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>Fighting for food at lunch</h3>
          <p>
            Raj Sharma, Mohit Rajawat, Vaishnavi, Anuj—the people who turned ordinary school days
            and mountain trips into your favourite stories. And when you think of them, it’s always
            the tiffins opening:
          </p>
          <div className="q">“Having lunch together, fighting for food 😭🫶🏻💕 wholesome moments.”</div>
          <div className="pics">
            <figure className="ph w-280 r-n1-5">
              <img
                src="/assets/aistudio/6f7af503-b7ef-4ca6-a669-b69830f16b2d_-_Sumitra_Bhadouriya_f5c1e57a.jpeg"
                alt="Sumitra and three friends smiling in an ornate carved mirror"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/6f7af503-b7ef-4ca6-a669-b69830f16b2d_-_Sumitra_Bhadouriya_f5c1e57a.jpeg',
                    'Sumitra and three friends smiling in an ornate carved mirror'
                  )
                }
              />
              <figcaption>mirror check with the gang</figcaption>
            </figure>
            <figure className="ph w-340 r-2">
              <img
                src="/assets/aistudio/IMG_2197_-_Sumitra_Bhadouriya_851f6df6.jpeg"
                alt="Friends relaxing together on a couch"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_2197_-_Sumitra_Bhadouriya_851f6df6.jpeg',
                    'Friends relaxing together on a couch'
                  )
                }
              />
              <figcaption>couch hangouts</figcaption>
            </figure>
            <figure className="ph w-340 r-n1">
              <img
                src="/assets/aistudio/IMG_2389_-_Sumitra_Bhadouriya_a59b22bf.jpeg"
                alt="Four girls sitting together making peace signs"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_2389_-_Sumitra_Bhadouriya_a59b22bf.jpeg',
                    'Four girls sitting together making peace signs'
                  )
                }
              />
              <figcaption>peace signs, late night</figcaption>
            </figure>
            <figure className="ph w-340 r-1-8">
              <img
                src="/assets/aistudio/IMG_1785_-_Sumitra_Bhadouriya_097f22a3.jpeg"
                alt="Sumitra and a friend smiling on the bus at night"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_1785_-_Sumitra_Bhadouriya_097f22a3.jpeg',
                    'Sumitra and a friend smiling on the bus at night'
                  )
                }
              />
              <figcaption>night bus laughs</figcaption>
            </figure>
            <figure className="ph w-300 r-n2">
              <img
                src="/assets/aistudio/340762b7-32b5-493b-ad42-5ba509b07640_-_Sumitra_Bhadouriya_43841e6d.jpeg"
                alt="Sumitra and her friend standing on river rocks by a waterfall"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/340762b7-32b5-493b-ad42-5ba509b07640_-_Sumitra_Bhadouriya_43841e6d.jpeg',
                    'Sumitra and her friend standing on river rocks by a waterfall'
                  )
                }
              />
              <figcaption>by the waterfall rocks</figcaption>
            </figure>
            <figure className="ph w-300 r-1-5">
              <img
                src="/assets/aistudio/IMG_3489_-_Sumitra_Bhadouriya_7a0cc749.jpeg"
                alt="Sumitra smiling under flowering green branches with a friend"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_3489_-_Sumitra_Bhadouriya_7a0cc749.jpeg',
                    'Sumitra smiling under flowering green branches with a friend'
                  )
                }
              />
              <figcaption>sunlight and green leaves</figcaption>
            </figure>
            <figure className="ph w-380 r-n1-5">
              <img
                src="/assets/aistudio/IMG_6524_-_Sumitra_Bhadouriya_5368ebc2.jpeg"
                alt="Five friends standing together in a sunlit tea garden"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_6524_-_Sumitra_Bhadouriya_5368ebc2.jpeg',
                    'Five friends standing together in a sunlit tea garden'
                  )
                }
              />
              <figcaption>up in the tea garden</figcaption>
            </figure>
            <figure className="ph w-400 r-2">
              <img
                src="/assets/aistudio/IMG_6444_-_Sumitra_Bhadouriya_8738f657.jpeg"
                alt="Full batch group lined up outside a stone church"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/IMG_6444_-_Sumitra_Bhadouriya_8738f657.jpeg',
                    'Full batch group lined up outside a stone church'
                  )
                }
              />
              <figcaption>everyone outside the stone church</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>Nursery to now</h3>
          <p>
            From your very first class teacher to the mentor who guided you through senior years,
            these are the words you wanted to leave behind for Poonam ma’am and Manoj sir.
          </p>
          <div className="note r-n1">
            <b>To Poonam ma’am</b>
            <div className="hw">
              You were my first class teacher back in nursery, and you watched me grow up right
              inside this school. Thank you for being there from the very beginning.
            </div>
          </div>
          <div className="note r-1-2">
            <b>To Manoj sir</b>
            <div className="hw">
              Thank you for guiding us and helping us so much along the way—there are honestly so
              many things about how much you’ve done for us that I can’t even describe in words.
            </div>
          </div>
        </section>

        <section className="ch">
          <h3>Law books and everything after</h3>
          <p>
            After 12th, you’re heading into law—and knowing how much you love multitasking, nobody
            doubts you’ll juggle casebooks and ten other dreams without breaking a sweat. Wherever
            that courtroom or career takes you, remember: <em>is bar sab sahi hoga.</em>
          </p>
        </section>

        <section className="ch letter">
          <h3>No favourite junior (allegedly)</h3>
          <p>When we asked who your favourite junior was, you didn’t even pretend:</p>
          <div className="q">“Uhmm sorry nobody.”</div>
          <p>Honest as always—and somehow still impossible not to smile at. Wishing you the very best ahead, Sumi didi.</p>
        </section>

        <section className="ch letter who-you-are">
          <h3>Who you are to meee</h3>
          <div className="who-title">Sumi didiiiii</div>
        </section>

        <div className="back-wrap">
          <button type="button" className="lnk profBack" onClick={onNext}>
            next
          </button>
        </div>
      </div>
    </section>
  );
}

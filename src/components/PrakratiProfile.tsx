import { useEffect, useRef } from 'react';

interface ProfileProps {
  active: boolean;
  onOpenLightbox: (src: string, alt: string, rotateDeg?: 90 | -90) => void;
  onNext: () => void;
}

export function PrakratiProfile({ active, onOpenLightbox, onNext }: ProfileProps) {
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
      id="prof2"
    >
      <div className="wrap">
        <header className="hero">
          <figure className="pol">
            <img
              src="/media/pav.webp"
              alt="Prakrati smiling with a pink flower by her cheek"
              referrerPolicy="no-referrer"
            />
          </figure>
          <h2>Hi, Prakrati didiiiii.</h2>
          <p className="sm">I made this so you’d remember how loved you are.</p>
          <p className="hw">
            Creative. Fashionable. Beautiful.
            <br />
            Three words, and every one of them is you.
          </p>
          <span className="stamp">Arey Yarr</span>
          <p className="sm sm-stamp">I’m going to miss hearing it</p>
        </header>

        <section className="ch">
          <h3>The laughter you leave behind</h3>
          <p>
            One day these corridors will go quiet, and I’ll swear I can still hear you laughing at
            the wrong time, trying so hard not to get caught. 😂 That’s the you we’ll keep. The
            lunch breaks that went on too long, the silly talks, the endless laughter.
          </p>
          <div className="q">
            “All the little moments with my friends that turned into beautiful memories.”
          </div>
          <p>They were never little. Not to your friends, and not to us.</p>
          <div className="pics">
            <figure className="ph w-340 r-n1-5">
              <img
                src="/media/p1.webp"
                alt="Prakrati in a white blouse, smiling with her eyes closed"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/media/p1.webp',
                    'Prakrati in a white blouse, smiling with her eyes closed'
                  )
                }
              />
              <figcaption>I’m keeping this smile</figcaption>
            </figure>
          </div>
        </section>

        <section className="big">
          <span>What will you miss the most?</span>
          <em>The fun with friends.</em>
          <span>
            Lunch breaks, endless laughter, just being together. We’ll miss it with you.
          </span>
        </section>

        <section className="ch">
          <h3>If you could go back</h3>
          <p>
            If you could live one school day again, you’d pick your favourite day with your
            friends, because you wish you could feel those happy moments once more.
          </p>
          <p>
            I wish I could hand that day back to you. I can’t. But you gave your friends days worth
            wanting back, and that is a rare thing to leave behind.
          </p>
          <div className="pics">
            <figure className="ph w-420 r-1">
              <img
                src="/media/p2.webp"
                alt="A collage of friends in green school blazers"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/p2.webp', 'A collage of friends in green school blazers')
                }
              />
              <figcaption>the day I’d give you back</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>Your people</h3>
          <p>
            It was never one person. It was all of them, the friends who made even ordinary school
            days special.
          </p>
          <div className="q">
            “All the silly talks, endless laughter and little moments we shared together. I’ll
            cherish them forever.”
          </div>
          <p>
            And Palak Bhadouriya, your favourite junior, is going to miss you more than she’ll ever
            say. I hope she reads this and cries a little.
          </p>
          <div className="note r-n1">
            <b>A thank-you for a teacher</b>
            <div className="hw">
              Thank you for guiding me, supporting me and always encouraging me to do better. I’ll
              always be grateful for your guidance.
            </div>
          </div>
        </section>

        <section className="ch">
          <h3>Wherever you go next</h3>
          <p>
            A successful ACCA professional. A face the camera loves. A daughter who makes her family
            proud. Go and be all of it. We’ll be the ones clapping the loudest from far away.
          </p>
          <div className="pics">
            <figure className="ph w-380 r-n1-5">
              <img
                src="/media/p3.webp"
                alt="Prakrati taking a mirror selfie in a red embroidered top"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/media/p3.webp',
                    'Prakrati taking a mirror selfie in a red embroidered top'
                  )
                }
              />
              <figcaption>red, mirrors and mehndi</figcaption>
            </figure>
            <figure className="ph w-340 r-2">
              <img
                src="/media/p4.webp"
                alt="Prakrati in a car wearing a black sweater"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/p4.webp', 'Prakrati in a car wearing a black sweater')
                }
              />
              <figcaption>window light</figcaption>
            </figure>
            <figure className="ph w-280 r-n1">
              <img
                src="/media/p5.webp"
                alt="Prakrati in a polka-dot dress with very long hair and a flower"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/media/p5.webp',
                    'Prakrati in a polka-dot dress with very long hair and a flower'
                  )
                }
              />
              <figcaption>polka dots and a flower</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch letter who-you-are">
          <h3>Who you are to meee</h3>
          <div className="who-title">sundariiii</div>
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

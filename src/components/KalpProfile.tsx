import { useEffect, useRef } from 'react';

interface ProfileProps {
  active: boolean;
  onOpenLightbox: (src: string, alt: string, rotateDeg?: 90 | -90) => void;
  onNext: () => void;
}

export function KalpProfile({ active, onOpenLightbox, onNext }: ProfileProps) {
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
      id="prof3"
    >
      <div className="wrap">
        <header className="hero">
          <figure className="pol">
            <img
              src="/media/kav.webp"
              alt="Kalp in a white shirt and sunglasses"
              referrerPolicy="no-referrer"
            />
          </figure>
          <h2>Hi, Kalp bhaiyaaaa.</h2>
          <p className="sm">Baniya, to everyone who loves you. I made this for you.</p>
          <p className="hw">
            Topper, they say. Melophile. Mastikhor.
            <br />
            The school won’t sound the same without you.
          </p>
          <span className="stamp">Gali deta hun neww neww 😭</span>
          <p className="sm sm-stamp">your line, I couldn’t leave out</p>
        </header>

        <section className="ch">
          <h3>The room you stayed in</h3>
          <p>
            12th C. The same room in 11th, and again in 12th. Two years of the same walls, the same
            benches, the same board. One day someone else will sit in your seat, and they won’t
            know whose laughter used to fill it.
          </p>
          <p>
            You’ll balance books for a living one day, ACCA and all. None of it will add up to what
            these two years were worth.
          </p>
          <div className="pics">
            <figure className="ph w-340 r-n1-5">
              <img
                src="/media/k1.webp"
                alt="Kalp in a white shirt leaning on a wooden railing"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/k1.webp', 'Kalp in a white shirt leaning on a wooden railing')
                }
              />
              <figcaption>I’ll remember you like this</figcaption>
            </figure>
          </div>
        </section>

        <section className="big">
          <span>What will you miss the most?</span>
          <em>Friends. Obviously.</em>
          <span>🥹 And they’ll miss you right back, Baniya.</span>
        </section>

        <section className="ch">
          <h3>Two annual functions</h3>
          <p>
            Your 10th and your 12th. Two nights you’ll carry with you long after the lights go off.
            And with friends as mischievous as yours, you never needed one funny story, because
            every day was one. 😋
          </p>
          <p>Sneha, and everyone else who stood beside you, and the thing you’ll miss in the end:</p>
          <div className="q">“Our hangouts.”</div>
          <div className="pics">
            <figure className="ph w-400 r-1-2">
              <img
                src="/media/k4.webp"
                alt="Three friends on a bench covering their ears, eyes and mouth"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/media/k4.webp',
                    'Three friends on a bench covering their ears, eyes and mouth'
                  )
                }
              />
              <figcaption>see no evil, hear no evil, speak no evil</figcaption>
            </figure>
            <figure className="ph w-330 r-n1-5">
              <img
                src="/media/k5.webp"
                alt="Kalp with four friends standing along a railing"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/k5.webp', 'Kalp with four friends standing along a railing')
                }
              />
              <figcaption>the whole gang</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>Manoj sir</h3>
          <p>
            You’d say it was your friends who made school special, and then you’d stop and correct
            yourself:
          </p>
          <div className="q">
            “Actually, it was Manoj sir, more than my friends. He’s the best class teacher I’ve
            got.”
          </div>
          <p>
            One day, when you’re a chartered accountant, go back and tell him it started in that
            classroom. He’ll never forget it.
          </p>
        </section>

        <section className="ch">
          <h3>The juniors who’ll miss you</h3>
          <p>
            You didn’t pick one favourite junior. You picked the whole anchoring team of this year’s
            annual function.
          </p>
          <div className="q">
            “They are very fun to talk with, and super good at their job.”
          </div>
          <p>Coming from you, that means everything.</p>
          <div className="pics">
            <figure className="ph w-340 r-2">
              <img
                src="/media/k2.webp"
                alt="Kalp in a black sweater against a stone wall"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/k2.webp', 'Kalp in a black sweater against a stone wall')
                }
              />
              <figcaption>sun, shadow, stone wall</figcaption>
            </figure>
            <figure className="ph w-220 r-n1-5">
              <img
                src="/media/k3.webp"
                alt="Kalp taking a mirror selfie in a black sweater and wide jeans"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/media/k3.webp',
                    'Kalp taking a mirror selfie in a black sweater and wide jeans'
                  )
                }
              />
              <figcaption>mirror, mirror</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch letter who-you-are">
          <h3>Who you are to meee</h3>
          <div className="who-title">first senior ever to make friend</div>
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

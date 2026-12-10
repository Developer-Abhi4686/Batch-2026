import { useEffect, useRef } from 'react';
import { RotatedImg } from './RotatedImg';

interface ProfileProps {
  active: boolean;
  onOpenLightbox: (src: string, alt: string, rotateDeg?: 90 | -90) => void;
  onNext: () => void;
}

export function YashitaProfile({ active, onOpenLightbox, onNext }: ProfileProps) {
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
      id="prof4"
    >
      <div className="wrap">
        <header className="hero">
          <figure className="pol">
            <img
              className="img-rot-n90"
              src="/assets/aistudio/946658364_3285444928315269_1321913322876983722_n_7862843c.jpg"
              alt="Yashita smiling in a black top"
              referrerPolicy="no-referrer"
            />
          </figure>
          <h2>Hi, Yashita didiiiii.</h2>
          <p className="sm">
            Fortuner, Bauni, Yashi — whichever one you answer to, I made this for you.
          </p>
          <p className="hw">
            Pookie. Baccha. Clumsy.
            <br />
            Three words, and somehow every one of them is you.
          </p>
          <span className="stamp">Awww baccha 😭</span>
          <p className="sm sm-stamp">“Ru okey baccha, call kru?” — I’ll miss hearing that</p>
        </header>

        <section className="ch">
          <h3>12th C, and the staircase</h3>
          <p>
            Accounts notebooks open, that corner near the staircase where half the day’s stories
            began, and the kind of warmth that makes everyone feel looked after. You joked you’d
            miss the school’s poor management—then got honest about what really stayed.
          </p>
          <div className="q">“It’s tea and the friends it gave me … and ground.”</div>
          <p>
            The staircase will still be there after the last bell. It just won’t have Fortuner
            sitting there, checking in on everybody like she always does.
          </p>
          <div className="pics">
            <figure className="ph w-340 r-n1-5">
              <img
                src="/assets/aistudio/inbound1673232638253827706_-_Yashita_agrawal_eebd0126.jpg"
                alt="A pink gingham collage of Yashita and friends in green school blazers"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/inbound1673232638253827706_-_Yashita_agrawal_eebd0126.jpg',
                    'A pink gingham collage of Yashita and friends in green school blazers'
                  )
                }
              />
              <figcaption>Matargashti, and green blazers</figcaption>
            </figure>
            <figure className="ph w-360 r-2">
              <RotatedImg
                src="/assets/aistudio/inbound978324717393769796_-_Yashita_agrawal_bb36da04.jpg"
                alt="Yashita and her friends in green blazers smiling outdoors"
                rotateDeg={-90}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/inbound978324717393769796_-_Yashita_agrawal_bb36da04.jpg',
                    'Yashita and her friends in green blazers smiling outdoors',
                    -90
                  )
                }
              />
              <figcaption>the girls, outside</figcaption>
            </figure>
          </div>
        </section>

        <section className="big">
          <span>What’s the day you’d live again?</span>
          <em>Farewell practice days.</em>
          <span>
            The rehearsals, the trip with your friends, and the days you still miss the most. 🙂‍↕️💞
          </span>
        </section>

        <section className="ch">
          <h3>Becoming a witch (and the stage)</h3>
          <p>
            Aastha Bhadauria right beside you, classmates who made every ordinary day fun, and the
            unforgettable memory none of you will ever explain properly without laughing:
          </p>
          <div className="q">“Becoming a witch.”</div>
          <p>
            And we’re never letting you forget your very first time on stage—called up for the
            welcome speech on sports meet and farewell day, only to realise there was no anchor.
            Sister kept asking you to anchor everything while you panicked that everyone would get
            confused, and people ran everywhere looking for an anchor. Pure chaos, forever etched. 😭😭
          </p>
          <div className="pics">
            <figure className="ph w-320 r-n1-5">
              <img
                src="/assets/aistudio/inbound7479175697288576953_-_Yashita_agrawal_0d88ac91.jpg"
                alt="Three friends dressed as witches holding staffs in a classroom"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/inbound7479175697288576953_-_Yashita_agrawal_0d88ac91.jpg',
                    'Three friends dressed as witches holding staffs in a classroom'
                  )
                }
              />
              <figcaption>the witch coven</figcaption>
            </figure>
            <figure className="ph w-320 r-2">
              <img
                src="/assets/aistudio/inbound327476770872325132_-_Yashita_agrawal_c50e885a.jpg"
                alt="Yashita and two friends dressed as witches holding staffs"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/inbound327476770872325132_-_Yashita_agrawal_c50e885a.jpg',
                    'Yashita and two friends dressed as witches holding staffs'
                  )
                }
              />
              <figcaption>staffs up, witches out</figcaption>
            </figure>
            <figure className="ph w-340 r-1-8">
              <RotatedImg
                src="/assets/aistudio/inbound8785660083563157064_-_Yashita_agrawal_9539cc75.jpg"
                alt="Five friends in school uniform smiling in a classroom selfie"
                rotateDeg={-90}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/inbound8785660083563157064_-_Yashita_agrawal_9539cc75.jpg',
                    'Five friends in school uniform smiling in a classroom selfie',
                    -90
                  )
                }
              />
              <figcaption>flower filter, full class energy</figcaption>
            </figure>
            <figure className="ph w-330 r-n1">
              <RotatedImg
                src="/assets/aistudio/inbound5122157049823433558_-_Yashita_agrawal_6df057b0.jpg"
                alt="Four friends in green uniform smiling with flower stickers"
                rotateDeg={-90}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/inbound5122157049823433558_-_Yashita_agrawal_6df057b0.jpg',
                    'Four friends in green uniform smiling with flower stickers',
                    -90
                  )
                }
              />
              <figcaption>one more, just because</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>Manoj sir’s tea</h3>
          <p>
            Accounts was your favourite subject, and everyone knows who made those classes feel
            less like lectures and more like stories.
          </p>
          <div className="note r-n1">
            <b>To Manoj sir</b>
            <div className="hw">
              Thank you, sir. I like your lectures and the way you crack jokes. You explain chapters
              like you’re giving us tea—I loved that part the most. 😭
            </div>
          </div>
        </section>

        <section className="ch">
          <h3>Chairwoman Yashita</h3>
          <p>
            One day you’re going to own a big company, sit at the head of the table as Chairwoman,
            and live peacefully on your own terms. Don’t forget the staircase, the farewell
            rehearsals, and the way you always looked out for everyone around you.
          </p>
        </section>

        <section className="ch letter">
          <h3>From you, to all of us</h3>
          <p>You didn’t pick just one junior. You kept all of us.</p>
          <div className="q">
            “Can’t specify. Because every junior is precious to me. You all are pookies and fun
            tbh. Love you all.”
          </div>
        </section>

        <section className="ch letter who-you-are">
          <h3>Who you are to meee</h3>
          <div className="who-title">bauni badmoshhhh</div>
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

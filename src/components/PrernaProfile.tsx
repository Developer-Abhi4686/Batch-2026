import { useEffect, useRef } from 'react';
import { RotatedImg } from './RotatedImg';

interface ProfileProps {
  active: boolean;
  onOpenLightbox: (src: string, alt: string, rotateDeg?: 90 | -90) => void;
  onNext: () => void;
}

export function PrernaProfile({ active, onOpenLightbox, onNext }: ProfileProps) {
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
      id="prof"
    >
      <div className="wrap">
        <header className="hero">
          <figure className="pol">
            <img
              src="/media/prerna-avatar.jpg"
              alt="Prerna in a cream turtleneck leaning by a sunlit stone arch"
              referrerPolicy="no-referrer"
            />
          </figure>
          <h2>Hi, Prerna didiiiii.</h2>
          <p className="sm">I made this for you, so you’d have something to hold on to.</p>
          <p className="hw">
            Cool. Kind. Honest.
            <br />
            That’s how you’re walking out of these gates.
          </p>
          <span className="stamp">Dameee broo</span>
          <p className="sm sm-stamp">I wanted to hear it one more time</p>
        </header>

        <section className="ch">
          <h3>Before the last bell</h3>
          <p>
            One day soon, the last bell will ring, and I don’t think any of us are ready for it. I
            keep thinking about the library, your favourite corner. The shelves will still be there.
            They just won’t have you in front of them.
          </p>
          <p>
            You’ll become the researcher, the scientist, I know it. And somewhere in a lab, years
            from now, I hope you remember the blazers, the corridors, and the people who knew you
            before the world did.
          </p>
          <div className="q">“Class 12, and the new people I met.”</div>
          <p>I hope we were some of the new people.</p>
          <div className="pics">
            <figure className="ph w-360 r-n1-5">
              <img
                src="/media/5.webp"
                alt="Friends in green school blazers"
                referrerPolicy="no-referrer"
                onClick={() => onOpenLightbox('/media/5.webp', 'Friends in green school blazers')}
              />
              <figcaption>blazers on</figcaption>
            </figure>
            <figure className="ph w-320 r-2">
              <img
                src="/media/6.webp"
                alt="Friends in green blazers making peace signs"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/6.webp', 'Friends in green blazers making peace signs')
                }
              />
              <figcaption>peace signs, always</figcaption>
            </figure>
            <figure className="ph w-340 r-1-5">
              <img
                src="/media/4.webp"
                alt="Group in house t-shirts with braided hair"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/4.webp', 'Group in house t-shirts with braided hair')
                }
              />
              <figcaption>I’m keeping this one</figcaption>
            </figure>
            <figure className="ph w-230 r-n2">
              <img
                src="/media/12.webp"
                alt="Two friends posing in the school corridor"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/12.webp', 'Two friends posing in the school corridor')
                }
              />
              <figcaption>the corridor remembers</figcaption>
            </figure>
            <figure className="ph w-260 r-1-5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.14_PM_e7dfe1ed.jpeg"
                alt="Prerna in a maroon embroidered kurta and sunglasses on the school ground"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.14_PM_e7dfe1ed.jpeg',
                    'Prerna in a maroon embroidered kurta and sunglasses on the school ground'
                  )
                }
              />
              <figcaption>sunlit field, sunglasses on</figcaption>
            </figure>
            <figure className="ph w-260 r-n1-5">
              <RotatedImg
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.12_PM__1__b871ee2b.jpeg"
                alt="Prerna smiling in a pink embroidered kurta and clear glasses"
                rotateDeg={-90}
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.12_PM__1__b871ee2b.jpeg',
                    'Prerna smiling in a pink embroidered kurta and clear glasses',
                    -90
                  )
                }
              />
              <figcaption>pink kurta, quiet afternoon</figcaption>
            </figure>
          </div>
        </section>

        <section className="big">
          <span>What will you miss the most?</span>
          <em>Everything.</em>
          <span>So will we.</span>
        </section>

        <section className="ch">
          <h3>The ones who stayed, and the ones who couldn’t</h3>
          <p>
            There’s a school day you’d give anything to live again. The one with your old friends,
            the ones who left after 10th and are at home now.
          </p>
          <div className="q">“I wish they were with me in these last days of school.”</div>
          <p>
            I can’t bring them back. But Yogita and Chitranshi are right beside you, and I hope they
            hold your hand on the very last day. You’re surrounded by people who love you, and it
            shows.
          </p>
          <div className="pics">
            <figure className="ph w-380 r-n1">
              <img
                src="/media/15.webp"
                alt="Prerna in a pink kurta with two friends"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/15.webp', 'Prerna in a pink kurta with two friends')
                }
              />
              <figcaption>you, and the two who stayed</figcaption>
            </figure>
            <figure className="ph w-340 r-1-8">
              <img
                src="/media/7.webp"
                alt="Four friends in kurtas leaning together"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/7.webp', 'Four friends in kurtas leaning together')
                }
              />
              <figcaption>heads together, hearts too</figcaption>
            </figure>
            <figure className="ph w-280 r-n1-5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.13_PM__1__336a39bc.jpeg"
                alt="Prerna in a white shirt standing under a pink bougainvillea tree"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.13_PM__1__336a39bc.jpeg',
                    'Prerna in a white shirt standing under a pink bougainvillea tree'
                  )
                }
              />
              <figcaption>under the pink blossoms</figcaption>
            </figure>
            <figure className="ph w-280 r-2">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.13_PM_888ca918.jpeg"
                alt="Prerna smiling beneath bright pink bougainvillea flowers"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.13_PM_888ca918.jpeg',
                    'Prerna smiling beneath bright pink bougainvillea flowers'
                  )
                }
              />
              <figcaption>bougainvillea shade</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>The trip</h3>
          <p>
            Some memories don’t need words. When you think of your friends, you think of that trip.
          </p>
          <div className="q">“The trip we went on together this year.”</div>
          <p>
            When the exams are over and the classrooms go quiet, I hope you open these and laugh
            until your eyes sting.
          </p>
          <div className="pics">
            <figure className="ph w-300 r-n2">
              <img
                src="/media/1.webp"
                alt="Two friends in the sun by a stone wall"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/1.webp', 'Two friends in the sun by a stone wall')
                }
              />
              <figcaption>sunshine, stone wall</figcaption>
            </figure>
            <figure className="ph w-250 r-1-5">
              <img
                src="/media/8.webp"
                alt="Friends taking a mirror selfie"
                referrerPolicy="no-referrer"
                onClick={() => onOpenLightbox('/media/8.webp', 'Friends taking a mirror selfie')}
              />
              <figcaption>mirror selfie</figcaption>
            </figure>
            <figure className="ph w-240 r-n1">
              <img
                src="/media/2.webp"
                alt="Three selfies of friends"
                referrerPolicy="no-referrer"
                onClick={() => onOpenLightbox('/media/2.webp', 'Three selfies of friends')}
              />
              <figcaption>three frames</figcaption>
            </figure>
            <figure className="ph w-340 r-2">
              <img
                src="/media/13.webp"
                alt="Four friends crowded into a selfie"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/13.webp', 'Four friends crowded into a selfie')
                }
              />
              <figcaption>too many of you for one frame</figcaption>
            </figure>
            <figure className="ph w-330 r-n1-5">
              <img
                src="/media/14.webp"
                alt="Two friends cheek to cheek"
                referrerPolicy="no-referrer"
                onClick={() => onOpenLightbox('/media/14.webp', 'Two friends cheek to cheek')}
              />
              <figcaption>just you two</figcaption>
            </figure>
            <figure className="ph w-250 r-1-5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.12_PM_fa15d1d6.jpeg"
                alt="Prerna standing in front of a stone wall in a pink and white fluffy jacket"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.12_PM_fa15d1d6.jpeg',
                    'Prerna standing in front of a stone wall in a pink and white fluffy jacket'
                  )
                }
              />
              <figcaption>mountain air, pebble wall</figcaption>
            </figure>
            <figure className="ph w-250 r-n1">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.11_PM__2__004414b5.jpeg"
                alt="Prerna by the stone wall with mountains in the background"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.11_PM__2__004414b5.jpeg',
                    'Prerna by the stone wall with mountains in the background'
                  )
                }
              />
              <figcaption>peaks behind us</figcaption>
            </figure>
            <figure className="ph w-250 r-2">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.11_PM__1__124950cd.jpeg"
                alt="Prerna smiling with snow-dusted mountains behind her"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.11_PM__1__124950cd.jpeg',
                    'Prerna smiling with snow-dusted mountains behind her'
                  )
                }
              />
              <figcaption>blue sky, mountain ridge</figcaption>
            </figure>
            <figure className="ph w-250 r-n2">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.11_PM_385847c5.jpeg"
                alt="Prerna standing in a sunlit green tea garden"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.11_PM_385847c5.jpeg',
                    'Prerna standing in a sunlit green tea garden'
                  )
                }
              />
              <figcaption>tea garden sunlight</figcaption>
            </figure>
            <figure className="ph w-250 r-1-2">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.10_PM_d99f9e09.jpeg"
                alt="Prerna smiling amidst lush green bushes with hills behind"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.10_PM_d99f9e09.jpeg',
                    'Prerna smiling amidst lush green bushes with hills behind'
                  )
                }
              />
              <figcaption>quiet hills</figcaption>
            </figure>
            <figure className="ph w-250 r-n1-5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.09_PM__1__2866f3f7.jpeg"
                alt="Prerna looking back over her shoulder in the tea garden"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.09_PM__1__2866f3f7.jpeg',
                    'Prerna looking back over her shoulder in the tea garden'
                  )
                }
              />
              <figcaption>caught mid-turn</figcaption>
            </figure>
            <figure className="ph w-250 r-1-8">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.09_PM_674e6cd5.jpeg"
                alt="Prerna posing beside the stone wall under clear skies"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.09_PM_674e6cd5.jpeg',
                    'Prerna posing beside the stone wall under clear skies'
                  )
                }
              />
              <figcaption>clear sky morning</figcaption>
            </figure>
            <figure className="ph w-280 r-n1">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.08_PM_5710dd2d.jpeg"
                alt="Prerna taking a mirror selfie in a striped blue shirt"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.08_PM_5710dd2d.jpeg',
                    'Prerna taking a mirror selfie in a striped blue shirt'
                  )
                }
              />
              <figcaption>hotel mirror check</figcaption>
            </figure>
            <figure className="ph w-280 r-1-5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.06_PM_d8a4df6a.jpeg"
                alt="Prerna walking down an evening street under streetlamps"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.06_PM_d8a4df6a.jpeg',
                    'Prerna walking down an evening street under streetlamps'
                  )
                }
              />
              <figcaption>blue hour stroll</figcaption>
            </figure>
            <figure className="ph w-280 r-n1-5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.05_PM_d4a1143c.jpeg"
                alt="Prerna standing by a wrought-iron fence at dusk"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/assets/aistudio/WhatsApp_Image_2026-12-07_at_8.13.05_PM_d4a1143c.jpeg',
                    'Prerna standing by a wrought-iron fence at dusk'
                  )
                }
              />
              <figcaption>streetlights coming on</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch">
          <h3>For the ones who held you up</h3>
          <p>
            Ancy ma’am, Richa ma’am, Shanti ma’am, Manoj sir. Behind every Prerna who walks out of
            here a little braver, there were people who never gave up on her. These are the words
            you have for them.
          </p>
          <div className="note r-n1">
            <b>To Manoj sir</b>
            <div className="hw">
              I never thought any opportunity in my life would change me. But you gave me the chance
              to change myself. I gained so much confidence, and one more skill. I’m really
              grateful.
            </div>
          </div>
          <div className="note r-1-2">
            <b>To Richa ma’am</b>
            <div className="hw">
              Such a kind and sweet soul. You always comfort us, never make us feel down or
              disrespected, and you come to help whenever we need you. Love you, as always. 🩷
            </div>
          </div>
          <div className="note r-n0-8">
            <b>To Shanti ma’am</b>
            <div className="hw">
              I know I don’t like chemistry that much. But you always tried to reach out and help
              me, and whenever my marks were lower than I’d expected, you motivated me.
            </div>
          </div>
        </section>

        <section className="ch letter">
          <h3>Your letter to us</h3>
          <p>
            Your juniors are the ones who made your school journey extra special. Here is what you
            have to say to us.
          </p>
          <div className="hw">
            You are all my favourites. After the Annual Function I realised how attached I’ve become
            to you. I love you sooo much, you feel like my real homies.
          </div>
          <div className="hw">
            Purvi, you feel like my little sister. You always loved me, and I feel it. 🩷
          </div>
          <div className="hw">
            And the boys, wowww. You’re the greenest flags ever, you know how to respect a senior.
            Sometimes you make fun of me, but I miss even that now.
          </div>
          <div className="hw">
            Devendra, I swear, if I ever had a brother of my own, he’d look exactly like you. You
            have every quality I’d want to teach my own blood brother. I’ve never seen such a
            gentleman, such a pookie, such a kind person.
          </div>
          <div className="hw">
            Devansh, my brother from another mother, my buddy. I miss him a little extra. You made
            me realise that all boys are not the same. You always call me “didi… didi” and share
            the things that make you uncomfortable, and that makes me feel close to you all. I love
            being an elder sister here. Sometimes you made me angry, but as a sister I always
            laughed at your jokes.
          </div>
          <div className="hw">
            And at last, Abhi. Wowww. Good at studies, music, speaking, and a green flag too.
            Thanks, yaar, for making our practice days extra beautiful. I know sometimes you flex,
            but I’m always grateful to have you as my junior.
          </div>
          <div className="hw">
            In these last months of school I miss all of you so much. All my love, from your big
            sister.
          </div>
          <div className="pics">
            <figure className="ph w-360 r-n1-5">
              <img
                src="/media/3.webp"
                alt="Prerna in a blue gown with juniors in suits"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/3.webp', 'Prerna in a blue gown with juniors in suits')
                }
              />
              <figcaption>annual function days</figcaption>
            </figure>
            <figure className="ph w-260 r-1-5">
              <img
                src="/media/9.webp"
                alt="Prerna in a gown standing back to back with a friend"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox(
                    '/media/9.webp',
                    'Prerna in a gown standing back to back with a friend'
                  )
                }
              />
              <figcaption>back to back</figcaption>
            </figure>
            <figure className="ph w-380 r-n1">
              <img
                src="/media/10.webp"
                alt="A big group photo in festive outfits"
                referrerPolicy="no-referrer"
                onClick={() =>
                  onOpenLightbox('/media/10.webp', 'A big group photo in festive outfits')
                }
              />
              <figcaption>everyone, squeezed in</figcaption>
            </figure>
            <figure className="ph w-340 r-2">
              <img
                src="/media/11.webp"
                alt="Prerna with juniors in suits"
                referrerPolicy="no-referrer"
                onClick={() => onOpenLightbox('/media/11.webp', 'Prerna with juniors in suits')}
              />
              <figcaption>with the boys</figcaption>
            </figure>
          </div>
        </section>

        <section className="ch letter">
          <h3>And now it’s our turn</h3>
          <p>
            You had so much to say to us. So the four people you spoke about answer you back.
          </p>
          <div className="note r-n1">
            <b>Purvi</b>
            <div className="hw">
              Prerna didiiiii, you said I feel like your little sister. It goes both ways. You were
              warm to me from the start, and I’m going to miss having an elder sister at school.
              Wherever you go, please keep being exactly you. 🩷
            </div>
          </div>
          <div className="note r-1-2">
            <b>Devendra</b>
            <div className="hw">
              Reading what you wrote about me made me smile for a long time. I’m not sure I deserve
              “gentleman”, but I’ll try to live up to it. Thank you for treating us like family.
              You’re the kind of senior we hope to be one day.
            </div>
          </div>
          <div className="note r-n0-8">
            <b>Devansh</b>
            <div className="hw">
              Didi, you said you laugh at my jokes even when I make you angry, so I’m not going to
              stop telling them. Thank you for always listening. You’re my sister from another
              mother too. I already miss you, a little extra.
            </div>
          </div>
          <div className="note r-1">
            <b>Abhi</b>
            <div className="hw">
              Okay, I admit it, sometimes I flex. But our practice days were the best part, and that
              was because of you. Thank you for the kind words. I’ll keep the music going for you.
            </div>
          </div>
        </section>

        <section className="ch letter who-you-are">
          <h3>Who you are to meee</h3>
          <div className="who-title">guchupuchuuuu</div>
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

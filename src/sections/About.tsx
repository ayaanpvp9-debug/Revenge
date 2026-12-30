import { useEffect, useRef } from "react";
import { gsap, revealMaskedImage, revealSplitText, prefersReducedMotion } from "../lib/motion";
import SplitText from "../components/SplitText";

const PILLARS = [
  {
    num: "i",
    title: "Listening first",
    desc: "Every ritual begins with a conversation — about texture, tone, history and the way you wish to feel when you leave the chair.",
  },
  {
    num: "ii",
    title: "Craft over trends",
    desc: "Techniques chosen for longevity and character rather than the season's noise. Work that grows out gracefully, never against you.",
  },
  {
    num: "iii",
    title: "Quiet luxury",
    desc: "Warm stone, soft light and unhurried hands. An atmosphere composed like a film set — calm enough to hear yourself think.",
  },
];

export default function About() {
  const root = useRef<HTMLElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const detailImg = useRef<HTMLImageElement>(null);
  const mainImg = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      const title = root.current?.querySelector<HTMLElement>(".about__title");
      if (title) revealSplitText(title, { start: "top 85%", stagger: 0.03 });

      root.current
        ?.querySelectorAll<HTMLElement>(".img-mask")
        .forEach((el) => revealMaskedImage(el, "top 88%"));

      const items = root.current?.querySelectorAll("[data-about-reveal]");
      if (items) {
        gsap.fromTo(
          items,
          { y: 34, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.05,
            stagger: 0.1,
            ease: "expo.out",
            clearProps: "filter",
            scrollTrigger: { trigger: ".about__pillars", start: "top 88%", once: true },
          }
        );
      }

      if (ghost.current && !prefersReducedMotion()) {
        gsap.to(ghost.current, {
          xPercent: -14,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      if (mainImg.current && !prefersReducedMotion()) {
        gsap.fromTo(
          mainImg.current,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: ".about__media-main",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      if (detailImg.current && !prefersReducedMotion()) {
        gsap.fromTo(
          detailImg.current,
          { yPercent: -7 },
          {
            yPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: ".about__media-detail",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="section section--ivory about" id="maison" ref={root}>
      <span className="about__ghost" ref={ghost} aria-hidden="true">
        A
      </span>
      <div className="shell">
        <div className="section-index eyebrow">
          <span className="section-index__num">01</span>
          <span className="eyebrow-rule">The Maison</span>
        </div>

        <div className="about__grid">
          <figure className="about__media-main" style={{ margin: 0 }}>
            <div className="img-mask">
              <img
                ref={mainImg}
                src="/images/about-atelier.jpg"
                alt="A stylist sculpting an elegant chignon with a gold comb in a travertine atelier"
                loading="lazy"
              />
            </div>
            <figcaption className="about__caption eyebrow">
              <span>The Atelier</span>
              <span>Fig. 01</span>
            </figcaption>
          </figure>

          <div className="about__copy">
            <SplitText
              lines={["More than", "beauty.", "An experience."]}
              as="h2"
              className="about__title"
              italicWords={["beauty.", "experience."]}
            />
            <p className="body-copy" data-about-reveal style={{ maxWidth: "46ch" }}>
              Maison Aurelle is conceived as a beauty atelier rather than a salon
              floor — a place where hair, skin and ritual are treated as one
              continuous craft. Travertine, champagne light and the soft percussion
              of shears set the tempo; every appointment slows to it.
            </p>
            <p className="body-copy" data-about-reveal style={{ maxWidth: "46ch", marginTop: "1.2rem" }}>
              Nothing here is hurried and nothing is formulaic. Your specialist
              studies bone structure, natural texture and lifestyle before a single
              strand is touched — then shapes colour, cut and care around the
              person, not the trend of the moment.
            </p>

            <div className="about__pillars">
              {PILLARS.map((pillar) => (
                <div className="pillar" key={pillar.num} data-about-reveal>
                  <span className="pillar__num">{pillar.num}</span>
                  <span className="pillar__title">{pillar.title}</span>
                  <span className="pillar__desc">{pillar.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <figure style={{ margin: 0 }} className="about__media-detail">
            <div className="img-mask">
              <img
                ref={detailImg}
                src="/images/about-detail.jpg"
                alt="Gold shears, a ceramic vessel and an olive branch arranged on travertine"
                loading="lazy"
                style={{ height: "114%", marginTop: "-7%" }}
              />
            </div>
            <figcaption className="about__caption eyebrow">
              <span>Tools of the Trade</span>
              <span>Fig. 02</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

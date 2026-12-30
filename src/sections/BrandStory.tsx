import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

const STATEMENT =
  "We compose beauty the way film composes light — patiently, precisely, and always in service of the person in the frame.";

const ITALIC_WORDS = new Set(["light", "film"]);

const META = ["Travertine & Oak", "Champagne Light", "Unhurried Hands", "One Guest at a Time"];

/**
 * Scene 02 — pinned brand-story interlude.
 * The salon photograph expands from a framed inset to full-bleed while the
 * statement illuminates word by word; the ghost word drifts against the scroll.
 */
export default function BrandStory() {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!root.current) return;

    if (prefersReducedMotion()) {
      gsap.set(root.current.querySelectorAll(".brandstory__word"), { opacity: 1 });
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 901px)", () => {
      const ctx = gsap.context(() => {
        const words = root.current?.querySelectorAll(".brandstory__word");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=170%",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          media.current,
          { clipPath: "inset(12% 7% 12% 7%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1.5 },
          0
        )
          .fromTo(
            media.current!.querySelector("img")!,
            { scale: 1.3 },
            { scale: 1.06, ease: "none", duration: 3.4 },
            0
          )
          .fromTo(
            words ?? [],
            { opacity: 0.13, y: 18, filter: "blur(6px)" },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              ease: "none",
              duration: 1.6,
              stagger: 0.09,
              clearProps: "filter",
            },
            0.35
          )
          .to(ghost.current, { xPercent: -14, ease: "none", duration: 3.4 }, 0)
          .fromTo(
            root.current?.querySelectorAll("[data-brandstory-bit]") ?? [],
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, ease: "power2.out", duration: 0.7, stagger: 0.1 },
            2.1
          );
      }, root);
      return () => ctx.revert();
    });

    mm.add("(max-width: 900px)", () => {
      const ctx = gsap.context(() => {
        const words = root.current?.querySelectorAll(".brandstory__word");
        if (words && words.length) {
          gsap.fromTo(
            words,
            { opacity: 0.13 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.05,
              scrollTrigger: { trigger: root.current, start: "top 78%", end: "bottom 42%", scrub: true },
            }
          );
        }
        gsap.fromTo(
          media.current,
          { clipPath: "inset(9% 5% 9% 5%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top+=40%", scrub: true },
          }
        );
        gsap.fromTo(
          media.current!.querySelector("img")!,
          { scale: 1.22 },
          {
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
        gsap.fromTo(
          root.current?.querySelectorAll("[data-brandstory-bit]") ?? [],
          { y: 28, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.09,
            ease: "expo.out",
            clearProps: "filter",
            scrollTrigger: { trigger: root.current, start: "top 72%", once: true },
          }
        );
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="brandstory" ref={root} aria-label="The Maison story">
      <div className="brandstory__media" ref={media}>
        <img
          src="/images/brand-story.jpg"
          alt="Cinematic wide view of the salon's travertine arches in golden light"
          loading="lazy"
        />
      </div>
      <div className="brandstory__veil" aria-hidden="true" />
      <span className="brandstory__ghost ghost-outline" ref={ghost} aria-hidden="true">
        Maison
      </span>

      <div className="shell brandstory__content">
        <div className="section-index eyebrow" data-brandstory-bit style={{ color: "var(--champagne)" }}>
          <span className="section-index__num">—</span>
          <span className="eyebrow-rule">Interlude · The Story</span>
        </div>

        <p className="brandstory__statement">
          {STATEMENT.split(" ").map((word, i) => {
            const clean = word.replace(/[.,—]/g, "").toLowerCase();
            const node = ITALIC_WORDS.has(clean) ? <em>{word}</em> : word;
            return (
              <span className="brandstory__word" key={i}>
                {node}
              </span>
            );
          })}
        </p>

        <div className="brandstory__meta eyebrow" data-brandstory-bit>
          {META.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

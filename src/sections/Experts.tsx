import { useEffect, useRef } from "react";
import { gsap, EASE, revealMaskedImage, prefersReducedMotion } from "../lib/motion";
import { EXPERTS } from "../data/site";
import SectionHeading from "../components/SectionHeading";

/**
 * Scene — Our Experts, redesigned as editorial credit rows:
 * oversized numerals, alternating portrait placement, hairline rules.
 * Portraits remain clearly-labelled placeholders.
 */
export default function Experts() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      root.current
        ?.querySelectorAll<HTMLElement>(".expert-row__media")
        .forEach((media) => revealMaskedImage(media, "top 88%"));

      if (!prefersReducedMotion()) {
        root.current?.querySelectorAll<HTMLElement>(".expert-row__media img").forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: img.closest(".expert-row") as HTMLElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });

        root.current?.querySelectorAll("[data-expert-bit]").forEach((bit) => {
          gsap.fromTo(
            bit,
            { y: 26, opacity: 0, filter: "blur(8px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1,
              ease: EASE.expo,
              clearProps: "filter",
              scrollTrigger: { trigger: bit, start: "top 92%", once: true },
            }
          );
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="section section--ivory experts" id="experts" ref={root}>
      <div className="shell">
        <SectionHeading
          index="04"
          label="Our Experts"
          lines={["The hands", "behind the art"]}
          italicWords={["art"]}
          right={<span className="placeholder-note">Placeholder identities · portraits are editorial samples</span>}
        />

        <div className="experts__list">
          {EXPERTS.map((expert, i) => (
            <article className="expert-row" key={expert.id}>
              <span className="expert-row__num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="img-mask expert__media expert-row__media">
                <img src={expert.image} alt={expert.alt} loading="lazy" />
              </div>
              <div className="expert-row__body">
                <h3 className="expert__name" data-expert-bit>
                  {expert.name}
                </h3>
                <p className="expert__role eyebrow" data-expert-bit>
                  {expert.role}
                </p>
                <p className="expert__bio" data-expert-bit>
                  {expert.bio}
                </p>
                <span className="placeholder-note" data-expert-bit style={{ marginTop: "1.1rem" }}>
                  Placeholder profile
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

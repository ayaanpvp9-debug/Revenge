import { useEffect, useRef } from "react";
import { gsap, EASE, revealMaskedImage, prefersReducedMotion } from "../lib/motion";
import { EXPERTS } from "../data/site";
import SectionHeading from "../components/SectionHeading";

export default function Experts() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      root.current
        ?.querySelectorAll<HTMLElement>(".expert__media")
        .forEach((media) => {
          const wrap = media.parentElement;
          if (wrap) revealMaskedImage(media.closest(".expert") as HTMLElement, "top 88%");
        });

      if (!prefersReducedMotion()) {
        root.current?.querySelectorAll<HTMLElement>(".expert__media img").forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: img.closest(".expert") as HTMLElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });
      }

      if (!prefersReducedMotion()) {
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

        <div className="experts__grid">
          {EXPERTS.map((expert, i) => (
            <article className="expert" key={expert.id}>
              <span className="expert__ghost-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="img-mask expert__media">
                <img src={expert.image} alt={expert.alt} loading="lazy" />
              </div>
              <div className="expert__head" data-expert-bit>
                <h3 className="expert__name">{expert.name}</h3>
                <span className="eyebrow" style={{ color: "var(--beige)" }}>
                  0{i + 1}
                </span>
              </div>
              <p className="expert__role eyebrow" data-expert-bit>
                {expert.role}
              </p>
              <p className="expert__bio" data-expert-bit>
                {expert.bio}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

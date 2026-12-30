import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, revealSplitText } from "../lib/motion";
import { EXPERIENCE_STAGES } from "../data/site";
import SplitText from "../components/SplitText";

/**
 * Scene 05 — The Experience. "Step Into Something Beautiful."
 *
 * Redesigned as rising film panels: scrolling pins the scene and each new
 * photograph slides UP over the previous frame (no crossfade), its image
 * parallaxes against the rising edge for depth, and the headline words
 * illuminate one by one in sync with the stages. Runs at every viewport;
 * the stacked sequence below remains the reduced-motion fallback.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const mobileRoot = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const reduced = prefersReducedMotion();
  const stage = EXPERIENCE_STAGES[active];

  /* Stage copy transition */
  useEffect(() => {
    if (!copyRef.current || reduced) return;
    gsap.fromTo(
      copyRef.current.children,
      { opacity: 0, y: 22, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out", clearProps: "filter" }
    );
  }, [active, reduced]);

  /* Pinned rising-panels sequence (all viewports) */
  useEffect(() => {
    if (!root.current || reduced) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 0px)", () => {
      const ctx = gsap.context(() => {
        const title = root.current?.querySelector<HTMLElement>(".experience__title");
        if (title) revealSplitText(title, { start: "top 92%", stagger: 0.02 });

        const panels = gsap.utils.toArray<HTMLElement>(".exp-panel");
        const masks = title ? Array.from(title.querySelectorAll<HTMLElement>(".split-mask")) : [];
        const fill = root.current?.querySelector(".experience__progress-fill");

        // Words not yet "spoken" by their stage rest at low opacity
        if (masks.length > 1) gsap.set(masks.slice(1), { opacity: 0.3 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=260%",
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(
                EXPERIENCE_STAGES.length - 1,
                Math.floor(self.progress * EXPERIENCE_STAGES.length)
              );
              setActive((prev) => (prev === idx ? prev : idx));
            },
          },
        });

        // First frame slowly pushes in across the whole scene
        const firstImg = panels[0]?.querySelector("img");
        if (firstImg) {
          tl.fromTo(firstImg, { scale: 1.1 }, { scale: 1.2, ease: "none", duration: 3 }, 0);
        }
        if (fill) {
          tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 3 }, 0);
        }

        // Each following panel rises over the previous, image counter-parallaxing
        panels.forEach((panel, i) => {
          if (i === 0) return;
          const img = panel.querySelector("img");
          const at = 0.95 + (i - 1) * 1.0;
          tl.fromTo(
            panel,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 0.85 },
            at
          );
          if (img) {
            tl.fromTo(
              img,
              { yPercent: 14, scale: 1.14 },
              { yPercent: 0, scale: 1.06, ease: "none", duration: 0.85 },
              at
            );
          }
          if (masks[i - 1]) {
            tl.to(masks[i - 1], { opacity: 0.3, duration: 0.45, ease: "power2.out" }, at);
          }
          if (masks[i]) {
            tl.to(masks[i], { opacity: 1, duration: 0.55, ease: "power2.out" }, at + 0.1);
          }
        });
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [reduced]);

  return (
    <div id="experience">
      <section className="experience" ref={root} aria-label="The salon experience">
        <div className="experience__slides exp-panels__stack">
          {EXPERIENCE_STAGES.map((s, i) => (
            <div className="exp-panel" key={s.num} aria-hidden={i !== active}>
              <img src={s.image} alt={i === active ? s.alt : ""} loading={i === 0 ? "eager" : "lazy"} />
              <div className="exp-panel__scrim" aria-hidden="true" />
            </div>
          ))}
        </div>

        <div className="shell experience__inner">
          <div>
            <div className="section-index eyebrow" style={{ color: "var(--champagne)" }}>
              <span className="section-index__num">05</span>
              <span className="eyebrow-rule">Scene Five — The Experience</span>
            </div>
            <SplitText
              lines={["Step into", "something", "beautiful."]}
              as="h2"
              className="experience__title"
              italicWords={["beautiful."]}
            />
          </div>

          <div className="experience__foot">
            <div>
              <div className="experience__stage-copy" ref={copyRef} key={stage.num}>
                <span className="eyebrow" style={{ color: "var(--champagne)" }}>
                  {stage.num} — {stage.eyebrow}
                </span>
                <h3 className="experience__stage-title">{stage.title}</h3>
                <p className="body-copy" style={{ color: "rgba(245,240,232,0.78)", maxWidth: "38ch" }}>
                  {stage.copy}
                </p>
              </div>
              <div className="experience__progress" aria-hidden="true">
                <div className="experience__progress-fill" />
              </div>
            </div>
            <span className="experience__counter" aria-hidden="true">
              {stage.num}
              <span style={{ fontSize: "0.45em", opacity: 0.6 }}> / 03</span>
            </span>
          </div>
        </div>
      </section>

      <div className="experience-mobile" ref={mobileRoot} aria-label="The salon experience">
        {EXPERIENCE_STAGES.map((s) => (
          <div className="experience-mobile__item" key={s.num}>
            <img src={s.image} alt={s.alt} loading="lazy" />
            <div className="experience-mobile__scrim" aria-hidden="true" />
            <div className="experience-mobile__copy">
              <span className="eyebrow" style={{ color: "var(--champagne)" }}>
                {s.num} — {s.eyebrow}
              </span>
              <h3 className="experience__stage-title" style={{ marginTop: "0.5rem" }}>
                {s.title}
              </h3>
              <p className="body-copy" style={{ color: "rgba(245,240,232,0.85)", maxWidth: "36ch" }}>
                {s.copy}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

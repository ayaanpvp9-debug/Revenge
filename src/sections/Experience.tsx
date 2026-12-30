import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, revealSplitText } from "../lib/motion";
import { DisplacementStage } from "../lib/webgl";
import { EXPERIENCE_STAGES } from "../data/site";
import SplitText from "../components/SplitText";

/**
 * Scene 05 — The Experience.
 * A pinned full-screen sequence. On capable desktops the three salon scenes
 * cross-displace through a WebGL stage while the whole frame slowly pushes
 * in; elsewhere the same timeline crossfades photographic slides.
 * Mobile keeps a stacked, scroll-revealed sequence.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const mobileRoot = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<DisplacementStage | null>(null);
  const prevIdxRef = useRef(0);
  const [active, setActive] = useState(0);
  const [webglOk, setWebglOk] = useState(false);

  const reduced = prefersReducedMotion();
  const stage = EXPERIENCE_STAGES[active];

  /* WebGL stage init */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced || window.innerWidth < 901) return;
    const disp = new DisplacementStage(canvas);
    if (!disp.available) return;
    stageRef.current = disp;
    disp.onFirstFrame = () => setWebglOk(true);
    void disp.setImage(EXPERIENCE_STAGES[0].image);
    const parent = canvas.parentElement;
    const ro = new ResizeObserver(() => disp.resize());
    if (parent) ro.observe(parent);
    return () => {
      ro.disconnect();
      disp.destroy();
      stageRef.current = null;
    };
  }, [reduced]);

  /* Displace imagery when the scene advances */
  useLayoutEffect(() => {
    if (active === prevIdxRef.current) return;
    prevIdxRef.current = active;
    stageRef.current?.transitionTo(EXPERIENCE_STAGES[active].image, 1300);
  }, [active]);

  /* Stage copy transition */
  useEffect(() => {
    if (!copyRef.current || reduced) return;
    gsap.fromTo(
      copyRef.current.children,
      { opacity: 0, y: 22, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out", clearProps: "filter" }
    );
  }, [active, reduced]);

  /* Pinned cinematic sequence (desktop) */
  useEffect(() => {
    if (!root.current || reduced) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 901px)", () => {
      const ctx = gsap.context(() => {
        const title = root.current?.querySelector<HTMLElement>(".experience__title");
        if (title) revealSplitText(title, { start: "top 92%", stagger: 0.02 });

        const useWebgl = Boolean(stageRef.current?.available);
        const fill = root.current?.querySelector(".experience__progress-fill");
        const slides = gsap.utils.toArray<HTMLElement>(".experience__slide");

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

        // Slow camera push-in across the whole scene
        tl.fromTo(zoomRef.current, { scale: 1.02 }, { scale: 1.16, ease: "none", duration: 3 }, 0);
        if (fill) {
          tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 3 }, 0);
        }

        if (!useWebgl) {
          slides.forEach((slide, i) => {
            if (i === 0) return;
            tl.fromTo(
              slide,
              { opacity: 0 },
              { opacity: 1, ease: "none", duration: 0.7 },
              i - 0.3
            );
          });
        }
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [reduced]);

  /* Mobile stacked sequence reveals */
  useEffect(() => {
    if (!mobileRoot.current || reduced) return;
    const ctx = gsap.context(() => {
      mobileRoot.current?.querySelectorAll<HTMLElement>(".experience-mobile__item").forEach((item) => {
        const img = item.querySelector("img");
        const copy = item.querySelector(".experience-mobile__copy");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: item, start: "top 85%", once: true },
        });
        tl.fromTo(
          item,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power3.inOut" }
        );
        if (img) {
          tl.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 1.6, ease: "expo.out" }, 0);
          // Continuous scroll parallax while the scene crosses the viewport
          gsap.fromTo(
            img,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        }
        if (copy) {
          tl.fromTo(
            copy,
            { y: 30, opacity: 0, filter: "blur(8px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "expo.out", clearProps: "filter" },
            0.35
          );
        }
      });
    }, mobileRoot);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div id="experience">
      <section className="experience" ref={root} aria-label="The salon experience">
        <div className="exp-cine__zoom" ref={zoomRef}>
          <div className="experience__slides exp-cine__slides" style={{ opacity: webglOk ? 0 : 1 }}>
            {EXPERIENCE_STAGES.map((s, i) => (
              <div
                className="experience__slide"
                key={s.num}
                style={{ opacity: i === 0 ? 1 : 0 }}
                aria-hidden={i !== active}
              >
                <img src={s.image} alt={i === active ? s.alt : ""} loading={i === 0 ? "eager" : "lazy"} />
              </div>
            ))}
          </div>
          <canvas
            ref={canvasRef}
            className="exp-cine__canvas"
            aria-hidden="true"
            style={{ opacity: webglOk ? 1 : 0 }}
          />
        </div>
        <div className="experience__scrim" aria-hidden="true" />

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

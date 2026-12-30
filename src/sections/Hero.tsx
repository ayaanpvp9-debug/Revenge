import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, EASE, isDesktop, prefersReducedMotion, scrollTo, bindMagnetic } from "../lib/motion";
import { BRAND } from "../data/site";
import SplitText from "../components/SplitText";
import Magnetic from "../components/Magnetic";

interface HeroProps {
  revealed: boolean;
  onOpenBooking: (serviceId?: string) => void;
}

const PANEL_FLEX = [0.85, 1.5, 0.85];

/**
 * Scene 01 — Opening, redesigned as a triptych of film stills.
 * Three photographic panels expand like cinema frames; the headline is
 * set asymmetrically across them; scrolling pulls the panels apart at
 * different parallax depths. Identical composition at every viewport.
 */
export default function Hero({ revealed, onOpenBooking }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const magnetics = useRef<HTMLSpanElement[]>([]);

  /* Opening choreography: panels unfurl, headline rotates in */
  useEffect(() => {
    if (!revealed || !root.current) return;
    const el = root.current;
    const panels = Array.from(el.querySelectorAll<HTMLElement>(".hero2__panel"));
    const panelImgs = el.querySelectorAll(".hero2__panel img");
    const chars = el.querySelectorAll("[data-char]");
    const words = el.querySelectorAll("[data-support-word]");
    const cta = el.querySelectorAll("[data-hero2-cta]");
    const meta = el.querySelectorAll("[data-hero2-meta]");

    if (prefersReducedMotion()) {
      gsap.set(panels, { flexGrow: (i) => PANEL_FLEX[i] ?? 1 });
      gsap.set([chars, words, cta, meta], { opacity: 1, yPercent: 0, y: 0, rotation: 0, filter: "none" });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE.expo } });

      // Initial states (no flash before cues)
      tl.set(panels, { flexGrow: 0.01 }, 0)
        .set(panelImgs, { scale: 1.34, filter: "blur(14px)" }, 0)
        .set(chars, { yPercent: 118, opacity: 0, filter: "blur(12px)", rotation: 5 }, 0)
        .set(words, { y: 24, opacity: 0, filter: "blur(6px)" }, 0)
        .set(cta, { y: 26, opacity: 0, filter: "blur(8px)" }, 0)
        .set(meta, { y: 16, opacity: 0 }, 0);

      // Center frame opens first, side frames follow — a triptych unfurling
      tl.to(panels[1], { flexGrow: PANEL_FLEX[1], duration: 1.6, ease: EASE.inOut }, 0.1)
        .to(
          panelImgs,
          { scale: 1.08, filter: "blur(0px)", duration: 2.3, stagger: 0.14, clearProps: "filter" },
          0.1
        )
        .to(panels[0], { flexGrow: PANEL_FLEX[0], duration: 1.4, ease: EASE.inOut }, 0.6)
        .to(panels[2], { flexGrow: PANEL_FLEX[2], duration: 1.4, ease: EASE.inOut }, 0.75);

      // Kinetic headline — rotate-settle with blur-to-focus
      tl.to(
        chars,
        {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          rotation: 0,
          duration: 1.35,
          stagger: 0.028,
          clearProps: "filter",
        },
        0.7
      )
        .to(words, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, stagger: 0.05, clearProps: "filter" }, 1.4)
        .to(cta, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1, stagger: 0.1, clearProps: "filter" }, 1.6)
        .to(meta, { y: 0, opacity: 1, duration: 0.9, stagger: 0.09 }, 1.65);
    }, root);

    return () => ctx.revert();
  }, [revealed]);

  /* Depth: mouse drift + per-panel scroll parallax */
  useEffect(() => {
    if (!root.current) return;
    const cleanups: (() => void)[] = [];
    const panelsBox = panelsRef.current;
    const titleWrap = titleWrapRef.current;

    if (isDesktop() && !prefersReducedMotion() && panelsBox) {
      const px = gsap.quickTo(panelsBox, "x", { duration: 1.3, ease: "power3.out" });
      const py = gsap.quickTo(panelsBox, "y", { duration: 1.3, ease: "power3.out" });
      const tx = titleWrap ? gsap.quickTo(titleWrap, "x", { duration: 1.1, ease: "power3.out" }) : null;
      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        px(nx * -22);
        py(ny * -14);
        tx?.(nx * 14);
      };
      window.addEventListener("mousemove", onMove, { passive: true });
      cleanups.push(() => window.removeEventListener("mousemove", onMove));
    }

    if (!prefersReducedMotion()) {
      const speeds = [-6, 3, -10];
      root.current.querySelectorAll<HTMLElement>(".hero2__panel img").forEach((img, i) => {
        const tween = gsap.fromTo(
          img,
          { yPercent: speeds[i] * -1 },
          {
            yPercent: speeds[i],
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          }
        );
        cleanups.push(() => {
          tween.scrollTrigger?.kill();
          tween.kill();
        });
      });

      const content = root.current.querySelector(".hero2__content");
      if (content) {
        const t2 = gsap.to(content, {
          yPercent: -12,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        cleanups.push(() => {
          t2.scrollTrigger?.kill();
          t2.kill();
        });
      }
    }

    magnetics.current.forEach((m) => {
      if (m) cleanups.push(bindMagnetic(m, 0.22));
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const supportWords = BRAND.tagline.split(" ");

  return (
    <section className="hero2" id="top" ref={root} aria-label="Introduction">
      <div className="hero2__panels" ref={panelsRef}>
        <figure className="hero2__panel">
          <img src="/images/service-bridal.jpg" alt="" aria-hidden="true" loading="lazy" />
        </figure>
        <figure className="hero2__panel hero2__panel--center">
          <img
            src="/images/hero-center.jpg"
            alt="Editorial beauty portrait with sculpted dark waves in golden light"
            fetchPriority="high"
          />
        </figure>
        <figure className="hero2__panel">
          <img src="/images/service-colour.jpg" alt="" aria-hidden="true" loading="lazy" />
        </figure>
      </div>
      <div className="hero2__veil" aria-hidden="true" />

      <div className="shell hero2__content">
        <div className="hero2__toprow eyebrow" data-hero2-meta>
          <span className="eyebrow-rule">Maison de Beauté · Concept Atelier</span>
          <span>Scene 01 — Opening</span>
        </div>

        <div className="hero2__titlewrap" ref={titleWrapRef}>
          <SplitText
            lines={["Beauty is", "an art."]}
            as="h1"
            className="hero2__title"
            italicWords={["art."]}
          />
        </div>

        <div className="hero2__bottom">
          <div>
            <p className="hero2__support">
              {supportWords.map((word, i) => (
                <span key={i} data-support-word="" style={{ display: "inline-block", marginRight: "0.3em" }}>
                  {word}
                </span>
              ))}
            </p>
            <div className="hero2__actions">
              <span
                data-hero2-cta=""
                ref={(node) => {
                  if (node) magnetics.current[0] = node;
                }}
              >
                <button
                  type="button"
                  className="btn btn--light"
                  data-cursor="EXPLORE"
                  onClick={() => scrollTo("#maison")}
                >
                  <span className="btn__text">Discover Our World</span>
                  <ArrowDown className="btn__icon" size={13} strokeWidth={1.5} />
                </button>
              </span>
              <span
                data-hero2-cta=""
                ref={(node) => {
                  if (node) magnetics.current[1] = node;
                }}
              >
                <Magnetic strength={0.22}>
                  <button
                    type="button"
                    className="btn btn--solid-light"
                    data-cursor="BOOK"
                    onClick={() => onOpenBooking()}
                  >
                    <span className="btn__text">Reserve Your Experience</span>
                    <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
                  </button>
                </Magnetic>
              </span>
            </div>
          </div>

          <div className="hero2__meta" data-hero2-meta>
            <span className="eyebrow">01 — The Opening</span>
            <span className="eyebrow">An Atelier of Quiet Luxury</span>
            <span className="eyebrow" style={{ opacity: 0.65 }}>
              {BRAND.conceptNote}
            </span>
            <span className="hero__scroll" aria-hidden="true">
              <span className="eyebrow">Scroll</span>
              <span className="hero__scroll-track">
                <span className="hero__scroll-fill" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

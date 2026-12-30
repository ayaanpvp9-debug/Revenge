import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, EASE, isDesktop, prefersReducedMotion, scrollTo, bindMagnetic } from "../lib/motion";
import { BRAND } from "../data/site";
import SplitText from "../components/SplitText";

interface HeroProps {
  revealed: boolean;
  onOpenBooking: (serviceId?: string) => void;
}

export default function Hero({ revealed, onOpenBooking }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const parallax = useRef<HTMLDivElement>(null);
  const sharp = useRef<HTMLImageElement>(null);
  const blurred = useRef<HTMLImageElement>(null);
  const magnetics = useRef<HTMLSpanElement[]>([]);

  // Cinematic opening sequence
  useEffect(() => {
    if (!revealed || !root.current) return;

    const el = root.current;
    const chars = el.querySelectorAll("[data-char]");
    const words = el.querySelectorAll("[data-support-word]");
    const cta = el.querySelectorAll("[data-hero-cta]");
    const meta = el.querySelectorAll("[data-hero-meta]");

    if (prefersReducedMotion()) {
      gsap.set([chars, words, cta, meta], { opacity: 1, yPercent: 0, y: 0, filter: "none" });
      gsap.set(el.querySelectorAll(".hero__img"), { opacity: 1, scale: 1, x: 0, clipPath: "none" });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE.expo } });

      // Establish starting states immediately so nothing flashes before its cue
      tl.set(chars, { yPercent: 118, opacity: 0, filter: "blur(12px)" }, 0)
        .set(words, { y: 24, opacity: 0, filter: "blur(6px)" }, 0)
        .set(cta, { y: 26, opacity: 0, filter: "blur(8px)" }, 0)
        .set(meta, { y: 16, opacity: 0 }, 0);

      // 1 & 2 — image enters with directional motion blur and settles into a slow scale
      tl.fromTo(
        media.current,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: EASE.inOut },
        0
      )
        .fromTo(
          [sharp.current, blurred.current],
          { x: -90, scale: 1.24 },
          { x: 0, scale: 1.04, duration: 2.6, ease: EASE.expo },
          0
        )
        .fromTo(
          blurred.current,
          { opacity: 0.95 },
          { opacity: 0, duration: 1.85, ease: "power2.out" },
          0.1
        )
        .fromTo(
          "#mb-hero-h feGaussianBlur",
          { attr: { stdDeviation: "26 0" } },
          { attr: { stdDeviation: "0 0" }, duration: 1.8, ease: EASE.expo },
          0
        );

      // 3 & 4 — headline reveals through clip mask, letters blur-to-focus
      tl.fromTo(
        chars,
        { yPercent: 118, opacity: 0, filter: "blur(12px)" },
        {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.25,
          stagger: 0.024,
          clearProps: "filter",
        },
        0.55
      );

      // 5 — supporting copy stagger
      tl.fromTo(
        words,
        { y: 24, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.9,
          stagger: 0.05,
          clearProps: "filter",
        },
        1.2
      );

      // 6 — CTAs
      tl.fromTo(
        cta,
        { y: 26, opacity: 0, filter: "blur(8px)" },
        { y: 0, opacity: 1, filter: "blur(0px)", duration: 1, stagger: 0.1, clearProps: "filter" },
        1.42
      );

      // 7 — editorial metadata & scroll cue
      tl.fromTo(
        meta,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.09 },
        1.45
      );
    }, root);

    return () => ctx.revert();
  }, [revealed]);

  // Mouse parallax + scroll parallax
  useEffect(() => {
    if (!root.current || !media.current || !parallax.current) return;
    const cleanups: (() => void)[] = [];

    if (isDesktop() && !prefersReducedMotion()) {
      const mx = gsap.quickTo(media.current, "x", { duration: 1.2, ease: "power3.out" });
      const my = gsap.quickTo(media.current, "y", { duration: 1.2, ease: "power3.out" });
      const onMove = (e: MouseEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        mx(-nx * 18);
        my(-ny * 14);
      };
      window.addEventListener("mousemove", onMove, { passive: true });
      cleanups.push(() => window.removeEventListener("mousemove", onMove));
    }

    if (!prefersReducedMotion()) {
      const tween = gsap.to(parallax.current, {
        scale: 1.18,
        yPercent: 5,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      cleanups.push(() => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });

      // Camera push-out: content drifts up slower than the frame, ghost word counter-drifts
      const content = root.current.querySelector(".hero__content");
      if (content) {
        const t2 = gsap.to(content, {
          yPercent: -14,
          opacity: 0.3,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        cleanups.push(() => { t2.scrollTrigger?.kill(); t2.kill(); });
      }
      const ghostEl = root.current.querySelector(".hero__ghost");
      if (ghostEl) {
        const t3 = gsap.to(ghostEl, {
          xPercent: -16,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        cleanups.push(() => { t3.scrollTrigger?.kill(); t3.kill(); });
      }
    }

    magnetics.current.forEach((m) => {
      if (m) cleanups.push(bindMagnetic(m, 0.22));
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  const supportWords = BRAND.tagline.split(" ");

  return (
    <section className="hero" id="top" ref={root} aria-label="Introduction">
      <div className="hero__media" ref={media}>
        <div className="hero__media-parallax" ref={parallax}>
          <img
            ref={blurred}
            className="hero__img-blur"
            src="/images/hero-salon.jpg"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
          />
          <img
            ref={sharp}
            className="hero__img"
            src="/images/hero-salon.jpg"
            alt="Editorial beauty campaign portrait in a sunlit luxury salon"
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__vignette" aria-hidden="true" />
      <span className="hero__ghost ghost-outline" aria-hidden="true">
        Aurelle
      </span>
      <div className="hero__frame" aria-hidden="true" />
      <span className="hero__scene-tag eyebrow" data-hero-meta aria-hidden="true">
        Scene 01 — Opening
      </span>

      <div className="shell hero__content">
        <div className="hero__eyebrow eyebrow" data-hero-meta>
          <span className="hero__eyebrow-line" />
          <span>Maison de Beauté · Concept Atelier</span>
        </div>

        <SplitText
          lines={["Beauty is", "an art."]}
          as="h1"
          className="hero__title"
          italicWords={["art."]}
        />

        <div className="hero__bottom">
          <div>
            <p className="hero__support">
              {supportWords.map((word, i) => (
                <span
                  key={i}
                  data-support-word=""
                  style={{ display: "inline-block", marginRight: "0.3em" }}
                >
                  {word}
                </span>
              ))}
            </p>
            <div className="hero__actions">
              <span
                data-hero-cta=""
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
                data-hero-cta=""
                ref={(node) => {
                  if (node) magnetics.current[1] = node;
                }}
              >
                <button
                  type="button"
                  className="btn btn--solid-light"
                  data-cursor="BOOK"
                  onClick={() => onOpenBooking()}
                >
                  <span className="btn__text">Reserve Your Experience</span>
                  <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
                </button>
              </span>
            </div>
          </div>

          <div className="hero__aside" data-hero-meta>
            <span className="eyebrow">01 — The Opening</span>
            <span className="eyebrow">An Atelier of Quiet Luxury</span>
            <span className="eyebrow" style={{ opacity: 0.65, marginTop: "0.8rem" }}>
              {BRAND.conceptNote}
            </span>
          </div>
        </div>
      </div>

      <div className="hero__scroll" data-hero-meta aria-hidden="true">
        <span className="eyebrow">Scroll</span>
        <span className="hero__scroll-track">
          <span className="hero__scroll-fill" />
        </span>
      </div>
    </section>
  );
}

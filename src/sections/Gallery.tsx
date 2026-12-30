import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { gsap, EASE, prefersReducedMotion, scrollTo } from "../lib/motion";
import { GALLERY_ITEMS } from "../data/site";

/**
 * Scene 04 — The Gallery.
 * Desktop: a pinned horizontal film strip — vertical scroll drives the track,
 * images smear with velocity-proportional blur while moving fast and settle
 * to perfect sharpness at rest. Mobile: a stacked editorial column.
 * Every frame opens the cinematic lightbox.
 */
export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxImg = useRef<HTMLImageElement>(null);
  const lightboxRoot = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const stepLightbox = useCallback((dir: 1 | -1) => {
    setLightboxIndex((prev) =>
      prev === null ? prev : (prev + dir + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  }, []);

  const reduced = prefersReducedMotion();

  /* Horizontal traversal (desktop) + stacked reveals (mobile) */
  useEffect(() => {
    if (!root.current || reduced) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 901px)", () => {
      const ctx = gsap.context(() => {
        const track = trackRef.current;
        const viewport = viewportRef.current;
        if (!track || !viewport) return;

        const imgs = Array.from(root.current?.querySelectorAll<HTMLElement>(".gal-h__media img") ?? []);
        const proxy = { blur: 0 };
        const blurTo = gsap.quickTo(proxy, "blur", {
          duration: 0.4,
          ease: "power3.out",
          onUpdate: () => {
            const b = proxy.blur.toFixed(2);
            imgs.forEach((img) => {
              img.style.filter = `blur(${b}px)`;
            });
          },
        });

        const getDist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

        gsap.to(track, {
          x: () => -getDist(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${getDist()}`,
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const b = Math.min(9, Math.abs(self.getVelocity()) / 320);
              blurTo(b);
              if (progressFillRef.current) {
                progressFillRef.current.style.transform = `scaleX(${self.progress.toFixed(3)})`;
              }
            },
            onScrubComplete: () => blurTo(0),
          },
        });
      }, root);
      return () => ctx.revert();
    });

    mm.add("(max-width: 900px)", () => {
      const ctx = gsap.context(() => {
        root.current?.querySelectorAll<HTMLElement>("[data-gal-m-item]").forEach((item) => {
          gsap.fromTo(
            item,
            { y: 44, opacity: 0, filter: "blur(9px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1.05,
              ease: EASE.expo,
              clearProps: "filter",
              scrollTrigger: { trigger: item, start: "top 92%", once: true },
            }
          );
        });
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [reduced]);

  /* Swipe velocity blur for the mobile film strip */
  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track || reduced) return;
    const imgs = Array.from(track.querySelectorAll<HTMLElement>(".gal-m__media img"));
    const proxy = { blur: 0 };
    const blurTo = gsap.quickTo(proxy, "blur", {
      duration: 0.35,
      ease: "power3.out",
      onUpdate: () => {
        const f = `blur(${proxy.blur.toFixed(2)}px)`;
        imgs.forEach((img) => {
          img.style.filter = f;
        });
      },
    });
    let lastX = track.scrollLeft;
    let idle: number | undefined;
    const onScroll = () => {
      const dx = Math.abs(track.scrollLeft - lastX);
      lastX = track.scrollLeft;
      blurTo(Math.min(7, dx / 2.5));
      window.clearTimeout(idle);
      idle = window.setTimeout(() => blurTo(0), 150);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, [reduced]);

  /* Lightbox open / navigate animation */
  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.classList.add("is-locked");
    if (!reduced) {
      if (lightboxRoot.current) {
        gsap.fromTo(
          lightboxRoot.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: EASE.inOut }
        );
      }
      if (lightboxImg.current) {
        gsap.fromTo(
          lightboxImg.current,
          { opacity: 0, x: 80, scale: 1.04, filter: "blur(16px)" },
          { opacity: 1, x: 0, scale: 1, filter: "blur(0px)", duration: 0.95, ease: EASE.expo, clearProps: "filter" }
        );
      }
    }
    return () => document.body.classList.remove("is-locked");
  }, [lightboxIndex, reduced]);

  /* Keyboard controls */
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, closeLightbox, stepLightbox]);

  const current = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  const variantFor = (i: number) => {
    const size = i % 4 === 1 ? "gal-h__item--wide" : i % 4 === 3 ? "gal-h__item--square" : "";
    const lift = i % 2 === 0 ? "gal-h__item--lift" : "gal-h__item--drop";
    return `gal-h__item ${size} ${lift}`.trim();
  };

  return (
    <section className="gal" id="gallery" ref={root} aria-label="Gallery — editorial study">
      {/* ---------- Desktop horizontal film strip ---------- */}
      <div className="gal-h">
        <div className="gal-h__head">
          <div className="section-index eyebrow" style={{ color: "var(--champagne)", opacity: 1 }}>
            <span className="section-index__num">03</span>
            <span className="eyebrow-rule">Scene Four — The Gallery</span>
          </div>
          <span className="gal-h__hint eyebrow">
            Scroll to traverse
            <br />
            Select a frame to enlarge
          </span>
        </div>

        <div className="gal-h__viewport" ref={viewportRef}>
          <div className="gal-h__track" ref={trackRef}>
            <div className="gal-h__panel-intro">
              <h2 className="gal-h__title">
                Light <em>&amp;</em> Form
              </h2>
              <p className="gal-h__intro-copy body-copy">
                Hairstyles, transformations, bridal moments and the rooms
                themselves — an editorial study in the maison&apos;s own warm
                light, sequenced like frames from a film.
              </p>
              <span className="eyebrow" style={{ display: "inline-block", marginTop: "1.4rem", color: "var(--champagne)" }}>
                Eight frames — Concept photography
              </span>
            </div>

            {GALLERY_ITEMS.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={variantFor(i)}
                data-cursor="VIEW"
                aria-label={`View ${item.title} full-screen`}
                onClick={() => setLightboxIndex(i)}
              >
                <span className="gal-h__media">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </span>
                <span className="gal-h__caption">
                  <span>
                    <span className="gal-h__caption-num">{String(i + 1).padStart(2, "0")} </span>
                    <span className="gal-h__caption-title">{item.title}</span>
                  </span>
                  <span className="eyebrow">{item.category}</span>
                </span>
              </button>
            ))}

            <div className="gal-h__panel-end">
              <span className="eyebrow" style={{ color: "var(--champagne)" }}>
                End of study
              </span>
              <p className="gal-h__end-line">Your portrait is waiting in the chair.</p>
              <button
                type="button"
                className="btn btn--solid-light"
                data-cursor="BOOK"
                onClick={() => scrollTo("#booking", -10)}
              >
                <span className="btn__text">Reserve your sitting</span>
                <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        <div className="gal-h__progress" aria-hidden="true">
          <span className="gal-h__progress-fill" ref={progressFillRef} />
        </div>
      </div>

      {/* ---------- Mobile stacked editorial ---------- */}
      <div className="gal-mobile">
        <div className="shell">
          <div className="gal-mobile__head">
            <div className="section-index eyebrow" style={{ color: "var(--champagne)", opacity: 1 }}>
              <span className="section-index__num">03</span>
              <span className="eyebrow-rule">The Gallery</span>
            </div>
            <h2 className="gal-mobile__title">
              Light <em>&amp;</em> Form
            </h2>
          </div>

          <div className="gal-m__track" ref={mobileTrackRef}>
          {GALLERY_ITEMS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`gal-m__item${i % 3 === 1 ? " gal-m__item--wide" : ""}`}
              data-gal-m-item=""
              aria-label={`View ${item.title} full-screen`}
              onClick={() => setLightboxIndex(i)}
            >
              <span className="gal-m__media">
                <img src={item.image} alt={item.alt} loading="lazy" />
              </span>
              <span className="gal-m__caption">
                <span className="gal-m__caption-title">{item.title}</span>
                <span className="eyebrow">{item.category}</span>
              </span>
            </button>
          ))}
          </div>
          <p className="eyebrow" style={{ color: "var(--champagne)", marginTop: "1.4rem" }}>
            Swipe to traverse — tap a frame to enlarge
          </p>
        </div>
      </div>

      {/* ---------- Cinematic lightbox ---------- */}
      {current && lightboxIndex !== null && (
        <div
          className="lightbox is-open"
          ref={lightboxRoot}
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title} — full-screen view`}
        >
          <div className="lightbox__top">
            <span className="eyebrow">
              {String(lightboxIndex + 1).padStart(2, "0")} / {String(GALLERY_ITEMS.length).padStart(2, "0")}
            </span>
            <button type="button" className="icon-btn" aria-label="Close full-screen view" onClick={closeLightbox}>
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          <div className="lightbox__stage">
            <img
              key={current.id}
              ref={lightboxImg}
              className="lightbox__img"
              src={current.image}
              alt={current.alt}
            />
          </div>

          <div className="lightbox__bottom">
            <div>
              <span className="display" style={{ fontSize: "clamp(1.6rem,3vw,2.6rem)", textTransform: "none" }}>
                {current.title}
              </span>
              <span className="eyebrow" style={{ display: "block", marginTop: "0.4rem", color: "var(--champagne)" }}>
                {current.category}
              </span>
            </div>
            <div className="lightbox__nav">
              <button type="button" className="icon-btn" aria-label="Previous image" onClick={() => stepLightbox(-1)}>
                <ArrowLeft size={16} strokeWidth={1.5} />
              </button>
              <button type="button" className="icon-btn" aria-label="Next image" onClick={() => stepLightbox(1)}>
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

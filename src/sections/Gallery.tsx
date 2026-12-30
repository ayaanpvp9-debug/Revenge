import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { gsap, EASE, bindVelocityBlur, prefersReducedMotion } from "../lib/motion";
import { GALLERY_ITEMS, MOTION_STRIP } from "../data/site";
import SectionHeading from "../components/SectionHeading";

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const bannerImg = useRef<HTMLImageElement>(null);
  const stripTrack = useRef<HTMLDivElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxImg = useRef<HTMLImageElement>(null);
  const lightboxRoot = useRef<HTMLDivElement>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const stepLightbox = useCallback((dir: 1 | -1) => {
    setLightboxIndex((prev) =>
      prev === null ? prev : (prev + dir + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
    );
  }, []);

  // Scroll animations: banner parallax, masked grid reveals, motion strip
  useEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        if (bannerImg.current) {
          gsap.fromTo(
            bannerImg.current,
            { yPercent: -12 },
            {
              yPercent: -2,
              ease: "none",
              scrollTrigger: {
                trigger: ".gallery__banner",
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        root.current?.querySelectorAll<HTMLElement>(".gallery__item").forEach((item, i) => {
          const media = item.querySelector(".gallery__media");
          const img = item.querySelector("img");
          if (!media) return;
          const tl = gsap.timeline({
            scrollTrigger: { trigger: item, start: "top 90%", once: true },
            delay: (i % 2) * 0.08,
          });
          tl.fromTo(
            media,
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: EASE.inOut }
          );
          if (img) {
            tl.fromTo(
              img,
              { scale: 1.22, x: -34, filter: "blur(10px)" },
              { scale: 1.08, x: 0, filter: "blur(0px)", duration: 1.6, ease: EASE.expo, clearProps: "filter" },
              0
            );
          }
        });

        if (stripTrack.current) {
          const track = stripTrack.current;
          const wrap = track.parentElement;
          if (wrap) {
            const getDist = () => Math.max(0, track.scrollWidth - wrap.clientWidth + 40);
            gsap.to(track, {
              x: () => -getDist(),
              ease: "none",
              scrollTrigger: {
                trigger: ".motion-strip",
                start: "top 95%",
                end: () => `+=${getDist()}`,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });
          }
        }
      }
    }, root);

    const cleanups: (() => void)[] = [];
    root.current.querySelectorAll<HTMLElement>(".motion-strip__item img").forEach((img) => {
      cleanups.push(bindVelocityBlur(img, { axis: "x", maxBlur: 5, maxShift: 22, sensitivity: 300 }));
    });

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  // Lightbox open / navigate animation
  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.classList.add("is-locked");
    if (!prefersReducedMotion()) {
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
  }, [lightboxIndex]);

  // Keyboard controls for the lightbox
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

  return (
    <section className="section section--espresso gallery" id="gallery" ref={root}>
      <div className="shell">
        <SectionHeading
          index="03"
          label="The Gallery"
          lines={["A study in", "light & form"]}
          italicWords={["light"]}
          right={
            <p className="body-copy" style={{ maxWidth: "36ch", color: "rgba(245,240,232,0.66)" }}>
              Hairstyles, transformations, bridal moments and the rooms
              themselves — photographed in the maison's own warm light. Select
              any frame to view it full-screen.
            </p>
          }
        />

        <div className="gallery__banner img-mask">
          <img
            ref={bannerImg}
            className="mb-velocity"
            src="/images/salon-interior-2.jpg"
            alt="Salon interior with cream and gold chairs beneath backlit arched mirrors"
            loading="lazy"
          />
          <div className="gallery__banner-overlay">
            <span className="eyebrow">The Salon Floor</span>
            <span className="eyebrow" style={{ opacity: 0.75 }}>
              Interior — Concept Photography
            </span>
          </div>
        </div>

        <div className="gallery__grid">
          {GALLERY_ITEMS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`gallery__item gallery__item--${i + 1}`}
              data-cursor="VIEW"
              aria-label={`View ${item.title} full-screen`}
              onClick={() => setLightboxIndex(i)}
            >
              <span className="gallery__media img-mask">
                <img src={item.image} alt={item.alt} loading="lazy" />
              </span>
              <span className="gallery__caption">
                <span className="gallery__caption-title">{item.title}</span>
                <span className="eyebrow">{item.category}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="motion-strip">
          <div className="motion-strip__label eyebrow">
            <span>Motion Study — Scroll</span>
            <span>Velocity Blur · Directional</span>
          </div>
          <div className="motion-strip__track" ref={stripTrack}>
            {MOTION_STRIP.map((src, i) => (
              <div className="motion-strip__item" key={`${src}-${i}`}>
                <img src={src} alt="" aria-hidden="true" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </div>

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
            <button
              type="button"
              className="icon-btn"
              aria-label="Close full-screen view"
              onClick={closeLightbox}
            >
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
              <button
                type="button"
                className="icon-btn"
                aria-label="Previous image"
                onClick={() => stepLightbox(-1)}
              >
                <ArrowLeft size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Next image"
                onClick={() => stepLightbox(1)}
              >
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

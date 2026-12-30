import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Info, Star } from "lucide-react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { TESTIMONIALS } from "../data/site";
import SectionHeading from "../components/SectionHeading";

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);

  const go = useCallback((dir: 1 | -1) => {
    setIndex((prev) => (prev + dir + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, []);

  const goTo = useCallback((i: number) => setIndex(i), []);

  // Directional blur transition between quotes
  useEffect(() => {
    if (!quoteRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      quoteRef.current,
      { opacity: 0, y: 64, rotationX: 10, transformPerspective: 900, filter: "blur(12px)" },
      { opacity: 1, y: 0, rotationX: 0, filter: "blur(0px)", duration: 1.05, ease: "expo.out", clearProps: "filter" }
    );
  }, [index]);

  // Gentle auto-advance (paused on hover/focus/reduced motion)
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => go(1), 7000);
    return () => window.clearInterval(id);
  }, [paused, go]);

  // Ghost quotation mark drifts against the scroll
  useEffect(() => {
    if (!ghostRef.current || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      ghostRef.current,
      { xPercent: 6, yPercent: -4 },
      {
        xPercent: -10,
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: ghostRef.current.closest("section"), start: "top bottom", end: "bottom top", scrub: true },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const current = TESTIMONIALS[index];

  return (
    <section
      className="section testimonials"
      aria-label="Guest words"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="testimonials__ghost" ref={ghostRef} aria-hidden="true">
        &ldquo;
      </span>
      <div className="shell">
        <SectionHeading
          index="06"
          label="Guest Words"
          lines={["In their", "own words"]}
          italicWords={["words"]}
          right={
            <span className="placeholder-note">
              <Info size={13} strokeWidth={1.5} aria-hidden="true" />
              Sample placeholders — no reviews fabricated
            </span>
          }
        />

        <div className="testimonials__notice eyebrow">
          <Info size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>Placeholder testimonials — replace with verified guest reviews before launch</span>
        </div>

        <div className="testimonials__stage">
          <blockquote className="testimonials__quote" ref={quoteRef} key={current.id}>
            <span className="testimonials__mark" aria-hidden="true">
              &ldquo;
            </span>
            <p className="testimonials__text">{current.quote}</p>
            <footer className="testimonials__author">
              <div>
                <span className="eyebrow" style={{ display: "block", color: "var(--espresso)" }}>
                  {current.author}
                </span>
                <span className="eyebrow" style={{ display: "block", marginTop: "0.35rem", color: "var(--beige)" }}>
                  {current.service}
                </span>
              </div>
              <span className="testimonials__stars" aria-label={`Sample rating ${current.rating} of 5`}>
                {Array.from({ length: current.rating }).map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                ))}
              </span>
            </footer>
          </blockquote>
        </div>

        <div className="testimonials__controls">
          <div className="testimonials__dots" role="tablist" aria-label="Testimonials">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show placeholder testimonial ${i + 1}`}
                className={`testimonials__dot${i === index ? " is-active" : ""}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>

          <span className="eyebrow" aria-live="polite">
            {String(index + 1).padStart(2, "0")} — {String(TESTIMONIALS.length).padStart(2, "0")}
          </span>

          <div className="lightbox__nav">
            <button type="button" className="icon-btn" aria-label="Previous testimonial" onClick={() => go(-1)}>
              <ArrowLeft size={16} strokeWidth={1.5} />
            </button>
            <button type="button" className="icon-btn" aria-label="Next testimonial" onClick={() => go(1)}>
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

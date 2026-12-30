import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";

const TEXT =
  "Beauty, considered as a craft — unhurried, sensory, and entirely your own.";

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const words = root.current.querySelectorAll(".manifesto__word");
    const tween = gsap.to(words, {
      color: "rgba(36, 28, 25, 0.92)",
      stagger: 0.06,
      ease: "none",
      scrollTrigger: {
        trigger: root.current,
        start: "top 78%",
        end: "bottom 45%",
        scrub: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section className="manifesto" ref={root} aria-label="The Maison philosophy">
      <div className="shell">
        <p className="manifesto__text">
          {TEXT.split(" ").map((word, i) => (
            <span className="manifesto__word" key={i}>
              {word}
              {i < TEXT.split(" ").length - 1 ? " " : ""}
            </span>
          ))}
        </p>
        <div className="manifesto__foot eyebrow">
          <span>The Maison Philosophy</span>
          <span>01 — Begin</span>
        </div>
      </div>
    </section>
  );
}

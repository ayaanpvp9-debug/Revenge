import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion, EASE } from "../lib/motion";
import { BRAND } from "../data/site";

interface PreloaderProps {
  onReveal: () => void;
  onComplete: () => void;
}

export default function Preloader({ onReveal, onComplete }: PreloaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      onReveal();
      onComplete();
      return;
    }

    const counter = { value: 0 };
    const tl = gsap.timeline({ onComplete });
    tl.to(counter, {
      value: 100,
      duration: 1.15,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) {
          count.current.textContent = String(Math.round(counter.value)).padStart(3, "0");
        }
      },
    })
      .to(fill.current, { scaleX: 1, duration: 1.15, ease: "power2.inOut" }, 0)
      .to(
        root.current?.querySelectorAll(".preloader__inner") || [],
        { opacity: 0, y: -24, duration: 0.5, ease: EASE.power },
        "+=0.06"
      )
      .to(root.current, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 1.05,
        ease: EASE.inOut,
        onStart: onReveal,
      })
      .set(root.current, { display: "none" });

    const safety = window.setTimeout(() => {
      onReveal();
      onComplete();
    }, 4200);

    return () => {
      tl.kill();
      window.clearTimeout(safety);
    };
  }, [onReveal, onComplete]);

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader__inner">
        <span className="eyebrow preloader__sub">Maison de Beauté · Concept</span>
        <span className="preloader__mark">{BRAND.name}</span>
        <div className="preloader__bar">
          <div className="preloader__fill" ref={fill} />
        </div>
        <span className="preloader__count" ref={count}>
          000
        </span>
      </div>
    </div>
  );
}

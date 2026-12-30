import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

interface MarqueeProps {
  items: string[];
  dark?: boolean;
  label?: string;
}

/**
 * Velocity-reactive infinite marquee — a viral-template staple.
 * Scrolling faster speeds the strip up; scrolling up flips its direction;
 * both settle back to a calm idle drift. Pauses entirely off-screen.
 */
export default function Marquee({ items, dark = false, label }: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!track.current || !root.current || prefersReducedMotion()) return;

    const tween = gsap.to(track.current, {
      xPercent: -50,
      ease: "none",
      duration: 24,
      repeat: -1,
    });

    const speedTween = gsap.to(tween, { timeScale: 1, duration: 0.2, paused: true });

    const velocityTrigger = ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        const speed = gsap.utils.clamp(1, 5, 1 + Math.abs(v) / 450);
        gsap.to(tween, {
          timeScale: v < 0 ? -speed : speed,
          duration: 0.35,
          ease: "power3.out",
          overwrite: true,
        });
      },
      onScrubComplete: () => {
        gsap.to(tween, { timeScale: 1, duration: 0.8, ease: "power3.out", overwrite: true });
      },
    });

    const visibilityTrigger = ScrollTrigger.create({
      trigger: root.current,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        if (self.isActive) tween.play();
        else tween.pause();
      },
    });

    return () => {
      velocityTrigger.kill();
      visibilityTrigger.kill();
      speedTween.kill();
      tween.kill();
    };
  }, []);

  const half = (key: number) => (
    <div className="marquee__half" key={key} aria-hidden={key === 1}>
      {[...items, ...items].map((item, i) => (
        <span className="marquee__cell" key={`${item}-${i}`}>
          <span className={`marquee__word${i % 2 === 1 ? " marquee__word--outline" : ""}`}>{item}</span>
          <span className="marquee__sep" aria-hidden="true" />
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`marquee${dark ? " marquee--dark" : ""}`}
      ref={root}
      role="presentation"
      aria-label={label ?? items.join(" · ")}
    >
      <div className="marquee__track" ref={track}>
        {half(0)}
        {half(1)}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { gsap, isDesktop, prefersReducedMotion } from "../lib/motion";

export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isDesktop() || prefersReducedMotion() || !dot.current || !ring.current) return;

    const dotX = gsap.quickTo(dot.current, "x", { duration: 0.09, ease: "power3.out" });
    const dotY = gsap.quickTo(dot.current, "y", { duration: 0.09, ease: "power3.out" });
    const ringX = gsap.quickTo(ring.current, "x", { duration: 0.34, ease: "power3.out" });
    const ringY = gsap.quickTo(ring.current, "y", { duration: 0.34, ease: "power3.out" });

    let currentLabel = "";
    const onMove = (e: MouseEvent) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>("[data-cursor]");
      const nextLabel = interactive?.dataset.cursor || "";
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        setLabel(nextLabel);
        setExpanded(Boolean(nextLabel));
      }
    };

    const onLeave = () => setVisible(false);
    const onDown = () => gsap.to(ring.current, { scale: 0.82, duration: 0.18 });
    const onUp = () => gsap.to(ring.current, { scale: 1, duration: 0.35, ease: "expo.out" });

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <>
      <div
        ref={dot}
        className="cursor-dot"
        style={{ opacity: visible ? 1 : 0 }}
        aria-hidden="true"
      />
      <div
        ref={ring}
        className={`cursor-ring${expanded ? " is-expanded" : ""}`}
        style={{ opacity: visible ? 1 : 0 }}
        aria-hidden="true"
      >
        <span className="cursor-ring__label">{label}</span>
      </div>
    </>
  );
}

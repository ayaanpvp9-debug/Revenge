import { useEffect, useRef } from "react";
import { gsap, revealSplitText } from "../lib/motion";
import SplitText from "./SplitText";

interface SectionHeadingProps {
  index: string;
  label: string;
  lines: string[];
  italicWords?: string[];
  right?: React.ReactNode;
  className?: string;
}

export default function SectionHeading({
  index,
  label,
  lines,
  italicWords = [],
  right,
  className = "",
}: SectionHeadingProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      const title = root.current?.querySelector<HTMLElement>("[data-split-text]");
      if (title) revealSplitText(title, { start: "top 88%", stagger: 0.026 });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className={`section-head ${className}`} ref={root}>
      <div>
        <div className="section-index eyebrow">
          <span className="section-index__num">{index}</span>
          <span className="eyebrow-rule">{label}</span>
        </div>
        <SplitText
          lines={lines}
          as="h2"
          italicWords={italicWords}
          className="display"
        />
      </div>
      {right ? <div className="section-head__right">{right}</div> : null}
    </div>
  );
}

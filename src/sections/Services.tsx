import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, EASE, prefersReducedMotion, scrollTo } from "../lib/motion";
import { DisplacementStage } from "../lib/webgl";
import { SERVICES } from "../data/site";
import SplitText from "../components/SplitText";
import Magnetic from "../components/Magnetic";

const TITLE_LINES: Record<string, string[]> = {
  "haircut-styling": ["Haircut &", "Styling"],
  "hair-colouring": ["Hair", "Colouring"],
  "hair-treatments": ["Hair", "Treatments"],
  "bridal-makeup": ["Bridal", "Makeup"],
  "skin-treatments": ["Skin", "Treatments"],
  "manicure-pedicure": ["Manicure &", "Pedicure"],
  "spa-relaxation": ["Spa &", "Relaxation"],
  "personal-consultation": ["Personal", "Consultation"],
};

interface ServicesProps {
  onOpenBooking: (serviceId?: string) => void;
}

/**
 * Scene 03 — The Rituals.
 * Desktop: a pinned full-screen scene. Scrolling traverses the eight rituals;
 * imagery cross-displaces through a WebGL stage while oversized typography,
 * meta and the index rail stay in dialogue. Mobile: an editorial list.
 */
export default function Services({ onOpenBooking }: ServicesProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [webglOk, setWebglOk] = useState(false);
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<DisplacementStage | null>(null);
  const segFillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const stRef = useRef<{ start: number; end: number } | null>(null);
  const prevIdxRef = useRef(0);

  const active = SERVICES[activeIdx];
  const reduced = prefersReducedMotion();

  /* WebGL stage init (capable desktop only) */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced) return;
    const stage = new DisplacementStage(canvas);
    if (!stage.available) return;
    stageRef.current = stage;
    stage.onFirstFrame = () => setWebglOk(true);
    void stage.setImage(SERVICES[0].image);
    const parent = canvas.parentElement;
    const ro = new ResizeObserver(() => stage.resize());
    if (parent) ro.observe(parent);
    return () => {
      ro.disconnect();
      stage.destroy();
      stageRef.current = null;
    };
  }, [reduced]);

  /* Image displacement + copy choreography on ritual change */
  useLayoutEffect(() => {
    if (activeIdx === prevIdxRef.current) return;
    const dir = activeIdx > prevIdxRef.current ? 1 : -1;
    prevIdxRef.current = activeIdx;

    // Whip-pan transition — direction follows the scroll (or the tap)
    stageRef.current?.transitionTo(SERVICES[activeIdx].image, 1200, { mode: 1, dir });

    if (!root.current || reduced) return;
    const rail = root.current.querySelector<HTMLElement>(".svc-cine__index");
    const railBtn = root.current.querySelector<HTMLElement>(".svc-cine__index-btn.is-active");
    if (rail && railBtn && rail.scrollWidth > rail.clientWidth) {
      railBtn.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
    const chars = root.current.querySelectorAll(".svc-cine__title [data-char]");
    const bits = root.current.querySelectorAll("[data-svc-bit]");
    if (chars.length) {
      gsap.fromTo(
        chars,
        { yPercent: 118, opacity: 0, filter: "blur(10px)" },
        { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1.1, stagger: 0.018, ease: EASE.expo, clearProps: "filter" }
      );
    }
    if (bits.length) {
      gsap.fromTo(
        bits,
        { y: 26, opacity: 0, filter: "blur(8px)" },
        { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.9, stagger: 0.07, delay: 0.12, ease: EASE.expo, clearProps: "filter" }
      );
    }
  }, [activeIdx, reduced]);

  /* Pinned scroll traversal (desktop) + row reveals (mobile) */
  useEffect(() => {
    if (!root.current || reduced) return;
    const mm = gsap.matchMedia();

    // Pin only when the viewport is tall enough to fit the whole stack;
    // shorter viewports (landscape phones) flow unpinned — see the
    // (max-height: 560px) rules in cinematic.css. Tap navigation
    // (jumpTo fallback / setActiveIdx) still traverses every ritual.
    mm.add("(min-height: 561px)", () => {
      const ctx = gsap.context(() => {
        const tween = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${(SERVICES.length - 1) * window.innerHeight * 0.95}`,
            scrub: 0.5,
            pin: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              const idx = Math.min(SERVICES.length - 1, Math.floor(p * SERVICES.length));
              setActiveIdx((prev) => (prev === idx ? prev : idx));
              segFillRefs.current.forEach((el, i) => {
                if (!el) return;
                const local = Math.min(1, Math.max(0, p * SERVICES.length - i));
                el.style.transform = `scaleX(${local.toFixed(3)})`;
              });
            },
          },
        });
        if (stageWrapRef.current) {
          // Slow cinematic breathing zoom across the whole pin
          tween.fromTo(
            stageWrapRef.current,
            { scale: 1.02 },
            { scale: 1.1, ease: "none", duration: 1 },
            0
          );
        }
        stRef.current = tween.scrollTrigger ?? null;
      }, root);
      return () => ctx.revert();
    });


    return () => mm.revert();
  }, [reduced]);

  /* Mouse-tilt parallax on the stage (fine pointers only) */
  useEffect(() => {
    const rootEl = root.current;
    const wrap = stageWrapRef.current;
    if (!rootEl || !wrap || reduced) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const rx = gsap.quickTo(wrap, "rotationX", { duration: 0.9, ease: "power3.out" });
    const ry = gsap.quickTo(wrap, "rotationY", { duration: 0.9, ease: "power3.out" });
    const gx = ghostRef.current ? gsap.quickTo(ghostRef.current, "x", { duration: 1.1, ease: "power3.out" }) : null;
    const gy = ghostRef.current ? gsap.quickTo(ghostRef.current, "y", { duration: 1.1, ease: "power3.out" }) : null;

    const onMove = (e: MouseEvent) => {
      const r = rootEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ry(nx * 4);
      rx(-ny * 3);
      gx?.(-nx * 28);
      gy?.(-ny * 18);
    };

    rootEl.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      rootEl.removeEventListener("mousemove", onMove);
      gsap.set(wrap, { rotationX: 0, rotationY: 0 });
      if (ghostRef.current) gsap.set(ghostRef.current, { x: 0, y: 0 });
    };
  }, [reduced]);

  /* Hovering a ritual name previews its photograph (image only) */
  const previewService = (i: number) => {
    if (!stageRef.current || !webglOk || i === prevIdxRef.current) return;
    const dir = i > prevIdxRef.current ? 1 : -1;
    void stageRef.current.transitionTo(SERVICES[i].image, 650, { mode: 1, dir });
  };

  const jumpTo = (idx: number) => {
    const st = stRef.current;
    if (st && st.end > st.start) {
      const target = st.start + ((idx + 0.5) / SERVICES.length) * (st.end - st.start);
      scrollTo(target);
    } else {
      setActiveIdx(idx);
    }
  };

  const italicWord = active.title.split(" ").pop() ?? "";

  return (
    <section className="svc" id="rituals" ref={root} aria-label="Services — The Rituals">
      {/* ---------- Desktop cinematic scene ---------- */}
      <div className="svc-cine frame-corners">
        <div className="svc-cine__stage" ref={stageWrapRef}>
        <img
          className="svc-cine__fallback"
          src={active.image}
          alt={webglOk ? "" : active.alt}
          aria-hidden={webglOk}
          loading="lazy"
          style={{ opacity: webglOk ? 0 : 1 }}
        />
        <canvas
          ref={canvasRef}
          className="svc-cine__canvas"
          aria-hidden="true"
          style={{ opacity: webglOk ? 1 : 0 }}
        />
        </div>
        <div className="svc-cine__scrim" aria-hidden="true" />
        <span className="svc-cine__ghostwrap" ref={ghostRef} aria-hidden="true">
          <span className="svc-cine__ghost ghost-outline" key={active.id}>
            {active.num}
          </span>
        </span>

        <nav className="svc-cine__index" aria-label="Ritual index">
          {SERVICES.map((service, i) => (
            <button
              key={service.id}
              type="button"
              className={`svc-cine__index-btn${i === activeIdx ? " is-active" : ""}`}
              aria-current={i === activeIdx ? "true" : undefined}
              data-cursor="VIEW"
              onMouseEnter={() => previewService(i)}
              onMouseLeave={() => previewService(activeIdx)}
              onFocus={() => previewService(i)}
              onBlur={() => previewService(activeIdx)}
              onClick={() => jumpTo(i)}
            >
              <span>{service.title}</span>
              <span className="svc-cine__index-num">{service.num}</span>
            </button>
          ))}
        </nav>

        <div className="shell svc-cine__inner">
          <div className="svc-cine__top">
            <div>
              <div className="section-index eyebrow" style={{ color: "var(--champagne)", opacity: 1 }}>
                <span className="section-index__num">02</span>
                <span className="eyebrow-rule">Scene Three — The Rituals</span>
              </div>
              <div className="svc-cine__segments" aria-hidden="true">
                {SERVICES.map((service, i) => (
                  <button
                    key={service.id}
                    type="button"
                    className="svc-seg-btn"
                    data-cursor="VIEW"
                    aria-label={`Go to ${service.title}`}
                    aria-current={i === activeIdx ? "true" : undefined}
                    onClick={() => jumpTo(i)}
                  >
                    <span className={`svc-seg${i < activeIdx ? " is-done" : ""}`}>
                      <span
                        className="svc-seg__fill"
                        ref={(node) => {
                          segFillRefs.current[i] = node;
                        }}
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <span className="svc-cine__hint eyebrow">
              Scroll to traverse
              <br />
              Eight rituals
            </span>
          </div>

          <div className="svc-cine__main">
            <span className="svc-cine__kicker eyebrow" data-svc-bit>
              Ritual {active.num} — {active.duration}
            </span>
            <SplitText
              key={active.id}
              lines={TITLE_LINES[active.id] ?? [active.title]}
              as="h2"
              className="svc-cine__title"
              italicWords={[italicWord]}
            />
            <div className="svc-cine__card">
            <p className="svc-cine__desc body-copy" data-svc-bit>
              {active.description}
            </p>

            <div className="svc-cine__meta" data-svc-bit>
              <div>
                <span className="svc-cine__meta-label eyebrow">Investment</span>
                <span className="svc-cine__meta-value">{active.price}</span>
              </div>
              <div>
                <span className="svc-cine__meta-label eyebrow">Shortly</span>
                <span className="svc-cine__meta-value">{active.shortDesc}</span>
              </div>
            </div>

            <div className="svc-cine__actions" data-svc-bit>
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  className="btn btn--solid-light"
                  data-cursor="BOOK"
                  onClick={() => onOpenBooking(active.id)}
                >
                  <span className="btn__text">Reserve this ritual</span>
                  <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
                </button>
              </Magnetic>
              <button
                type="button"
                className="btn btn--light"
                data-cursor="NEXT"
                onClick={() => jumpTo((activeIdx + 1) % SERVICES.length)}
              >
                <span className="btn__text">Next ritual</span>
                <ArrowRight className="btn__icon" size={13} strokeWidth={1.5} />
              </button>
            </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}

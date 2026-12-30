import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, EASE, bindVelocityBlur, prefersReducedMotion, scrollTo } from "../lib/motion";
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
  const stageRef = useRef<DisplacementStage | null>(null);
  const segFillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const stRef = useRef<{ start: number; end: number } | null>(null);
  const prevIdxRef = useRef(0);

  const active = SERVICES[activeIdx];
  const reduced = prefersReducedMotion();

  /* WebGL stage init (capable desktop only) */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced || window.innerWidth < 901) return;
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
    prevIdxRef.current = activeIdx;

    stageRef.current?.transitionTo(SERVICES[activeIdx].image, 1150);

    if (!root.current || reduced) return;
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

    mm.add("(min-width: 901px)", () => {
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
        stRef.current = tween.scrollTrigger ?? null;
      }, root);
      return () => ctx.revert();
    });

    mm.add("(max-width: 900px)", () => {
      const ctx = gsap.context(() => {
        const rows = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-svc-row]") ?? []);
        rows.forEach((row, i) => {
          // Entrance with directional blur settle
          gsap.fromTo(
            row,
            { y: 46, opacity: 0, filter: "blur(8px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1,
              ease: EASE.expo,
              clearProps: "filter",
              scrollTrigger: { trigger: row, start: "top 94%", once: true },
            }
          );
          // Stacked-card depth: each covered card recedes and dims
          if (i < rows.length - 1) {
            gsap.to(row, {
              scale: 0.93,
              filter: "brightness(0.7)",
              ease: "none",
              scrollTrigger: {
                trigger: rows[i + 1],
                start: "top bottom",
                end: "top top+=150",
                scrub: true,
              },
            });
          }
        });
      }, root);
      // Touch-friendly velocity blur on the photography (lighter, still gated)
      const cleanups: (() => void)[] = [];
      root.current?.querySelectorAll<HTMLElement>(".svc-row__media img").forEach((img) => {
        cleanups.push(
          bindVelocityBlur(img, { axis: "y", maxBlur: 3, maxShift: 8, sensitivity: 300, allowMobile: true })
        );
      });
      return () => {
        cleanups.forEach((fn) => fn());
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, [reduced]);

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
        <div className="svc-cine__scrim" aria-hidden="true" />
        <span className="svc-cine__ghost ghost-outline" key={active.id} aria-hidden="true">
          {active.num}
        </span>

        <nav className="svc-cine__index" aria-label="Ritual index">
          {SERVICES.map((service, i) => (
            <button
              key={service.id}
              type="button"
              className={`svc-cine__index-btn${i === activeIdx ? " is-active" : ""}`}
              aria-current={i === activeIdx ? "true" : undefined}
              data-cursor="VIEW"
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
                  <span key={service.id} className={`svc-seg${i < activeIdx ? " is-done" : ""}`}>
                    <span
                      className="svc-seg__fill"
                      ref={(node) => {
                        segFillRefs.current[i] = node;
                      }}
                    />
                  </span>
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

      {/* ---------- Mobile editorial list ---------- */}
      <div className="svc-mobile">
        <div className="shell">
          <div className="svc-mobile__head">
            <div className="section-index eyebrow" style={{ color: "var(--champagne)", opacity: 1 }}>
              <span className="section-index__num">02</span>
              <span className="eyebrow-rule">The Rituals</span>
            </div>
            <h2 className="svc-mobile__title">
              Eight rituals, <em>one philosophy.</em>
            </h2>
          </div>

          {SERVICES.map((service) => (
            <article className="svc-row" key={service.id} data-svc-row>
              <div className="svc-row__media">
                <img src={service.image} alt={service.alt} loading="lazy" />
              </div>
              <div>
                <span className="svc-row__num">— {service.num}</span>
                <h3 className="svc-row__title">{service.title}</h3>
                <p className="svc-row__desc">{service.description}</p>
                <span className="svc-row__meta eyebrow">
                  {service.price} · {service.duration}
                </span>
                <button
                  type="button"
                  className="btn btn--solid-light"
                  onClick={() => onOpenBooking(service.id)}
                >
                  <span className="btn__text">Reserve</span>
                  <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

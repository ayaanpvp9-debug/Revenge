import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, EASE, bindVelocityBlur, prefersReducedMotion, scrollTo } from "../lib/motion";
import { SERVICES } from "../data/site";
import SplitText from "../components/SplitText";
import Magnetic from "../components/Magnetic";

interface ServicesProps {
  onOpenBooking: (serviceId?: string) => void;
}

export default function Services({ onOpenBooking }: ServicesProps) {
  const [activeId, setActiveId] = useState(SERVICES[0].id);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const active = SERVICES.find((s) => s.id === activeId) ?? SERVICES[0];

  // Cinematic transition whenever the selected ritual changes
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!stage.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const img = stage.current?.querySelector(".services__visual-img");
      const bits = stage.current?.querySelectorAll("[data-service-bit]");
      const tl = gsap.timeline();
      if (img) {
        tl.fromTo(
          img,
          { opacity: 0, x: -70, scale: 1.12, filter: "blur(16px)" },
          { opacity: 1, x: 0, scale: 1, filter: "blur(0px)", duration: 1.15, ease: EASE.expo, clearProps: "filter" },
          0
        );
      }
      if (bits) {
        tl.fromTo(
          bits,
          { opacity: 0, y: 26, filter: "blur(9px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.85, stagger: 0.07, ease: EASE.expo, clearProps: "filter" },
          0.08
        );
      }
    }, stage);
    return () => ctx.revert();
  }, [activeId]);

  // Entrance + horizontal rail scrub
  useEffect(() => {
    if (!root.current) return;
    const ctx = gsap.context(() => {
      const heading = root.current?.querySelector(".services__heading");
      if (heading && !prefersReducedMotion()) {
        // Simple blur-to-focus entrance for the oversized heading
        gsap.fromTo(
          heading.querySelectorAll("[data-char]"),
          { yPercent: 118, opacity: 0, filter: "blur(12px)" },
          {
            yPercent: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            stagger: 0.02,
            ease: EASE.expo,
            clearProps: "filter",
            scrollTrigger: { trigger: heading, start: "top 86%", once: true },
          }
        );
      }

      const introBits = root.current?.querySelectorAll("[data-services-intro]");
      if (introBits && !prefersReducedMotion()) {
        gsap.fromTo(
          introBits,
          { y: 30, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.1,
            ease: EASE.expo,
            clearProps: "filter",
            scrollTrigger: { trigger: ".services__intro", start: "top 85%", once: true },
          }
        );
      }

      // Horizontal rail driven by vertical scroll
      if (rail.current && !prefersReducedMotion()) {
        const track = rail.current.querySelector(".rail");
        const wrap = rail.current;
        if (track && wrap) {
          const getDist = () => Math.max(0, track.scrollWidth - wrap.clientWidth + 40);
          gsap.to(track, {
            x: () => -getDist(),
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top 82%",
              end: () => `+=${getDist()}`,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
        }
      }
    }, root);

    const cleanups: (() => void)[] = [];
    root.current.querySelectorAll<HTMLElement>(".rail-card__media img").forEach((img) => {
      cleanups.push(bindVelocityBlur(img, { axis: "x", maxBlur: 4, maxShift: 18, sensitivity: 320 }));
    });

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  const selectAndShow = (id: string) => {
    setActiveId(id);
    scrollTo("#rituals", -40);
  };

  return (
    <section className="section services" id="rituals" ref={root}>
      <div className="shell">
        <div className="services__intro">
          <div>
            <div className="section-index eyebrow" data-services-intro>
              <span className="section-index__num">02</span>
              <span className="eyebrow-rule">The Rituals</span>
            </div>
            <SplitText
              lines={["Eight rituals,", "one philosophy."]}
              as="h2"
              className="services__heading"
              italicWords={["philosophy."]}
            />
          </div>
          <p className="body-copy" data-services-intro style={{ maxWidth: "42ch", justifySelf: "end" }}>
            Hair, colour, skin, nails and stillness — each service is a short
            ceremony composed around you. Choose a ritual to preview it, then
            reserve it in under a minute. Prices are placeholders until the
            maison's real menu is set.
          </p>
        </div>

        <div className="services__tabs" role="tablist" aria-label="Services">
          {SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              role="tab"
              aria-selected={service.id === activeId}
              data-cursor="VIEW"
              className={`services__tab${service.id === activeId ? " is-active" : ""}`}
              onClick={() => setActiveId(service.id)}
            >
              <span className="services__tab-num">{service.num}</span>
              {service.title}
            </button>
          ))}
        </div>

        <div className="services__stage" ref={stage}>
          <div className="img-mask services__visual">
            <img
              key={active.id}
              className="services__visual-img"
              src={active.image}
              alt={active.alt}
              loading="lazy"
            />
            <div className="services__visual-caption eyebrow" data-service-bit>
              Ritual {active.num} — {active.title}
            </div>
          </div>

          <div className="services__detail">
            <span className="services__detail-num" data-service-bit>
              — {active.num}
            </span>
            <h3 className="services__detail-title" data-service-bit>
              {active.title}
            </h3>
            <p className="services__detail-desc body-copy" data-service-bit>
              {active.description}
            </p>
            <div className="services__meta" data-service-bit>
              <div>
                <span className="services__meta-label eyebrow">Investment</span>
                <span className="services__meta-value">{active.price}</span>
              </div>
              <div>
                <span className="services__meta-label eyebrow">Time</span>
                <span className="services__meta-value">{active.duration}</span>
              </div>
            </div>
            <div className="services__actions" data-service-bit>
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  className="btn btn--solid-dark"
                  data-cursor="BOOK"
                  onClick={() => onOpenBooking(active.id)}
                >
                  <span className="btn__text">Reserve this ritual</span>
                  <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
                </button>
              </Magnetic>
              <button
                type="button"
                className="btn btn--dark"
                data-cursor="EXPLORE"
                onClick={() => scrollTo("#gallery")}
              >
                <span className="btn__text">See it in the gallery</span>
                <ArrowRight className="btn__icon" size={13} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        <div className="rail-wrap" ref={rail}>
          <div className="rail-header eyebrow">
            <span>The full menu — scroll to traverse</span>
            <span>08 Rituals</span>
          </div>
          <div className="rail">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className="rail-card"
                data-cursor="VIEW"
                role="button"
                tabIndex={0}
                aria-label={`Preview ${service.title}`}
                onClick={() => selectAndShow(service.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    selectAndShow(service.id);
                  }
                }}
              >
                <div className="img-mask rail-card__media">
                  <img src={service.image} alt={service.alt} loading="lazy" />
                </div>
                <div className="rail-card__body">
                  <span className="rail-card__title">{service.title}</span>
                  <span className="rail-card__price">{service.price}</span>
                </div>
                <p className="rail-card__desc">{service.shortDesc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

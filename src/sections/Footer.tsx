import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import { gsap, prefersReducedMotion, scrollTo } from "../lib/motion";
import { BRAND, CONTACT, NAV_LINKS, SERVICES } from "../data/site";

interface FooterProps {
  onOpenBooking: (serviceId?: string) => void;
}

export default function Footer({ onOpenBooking }: FooterProps) {
  const root = useRef<HTMLElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current || !wordmark.current || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      wordmark.current,
      { yPercent: 34, xPercent: 1.5 },
      {
        yPercent: 0,
        xPercent: -1.5,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top 100%",
          end: "bottom bottom",
          scrub: true,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" ref={root}>
      <div className="footer-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" focusable="false">
          <path d="M0,64 C240,12 480,96 720,54 C960,16 1200,82 1440,36 L1440,90 L0,90 Z" />
        </svg>
      </div>
      <div className="shell">
        <div className="site-footer__wordmark" ref={wordmark} aria-hidden="true">
          AURELL<em>e</em>
        </div>

        <div className="site-footer__cols">
          <div>
            <p className="site-footer__col-title eyebrow">{BRAND.house}</p>
            <p className="body-copy" style={{ color: "rgba(245,240,232,0.62)", maxWidth: "34ch" }}>
              {BRAND.tagline} A cinematic concept for a contemporary luxury
              atelier — every detail below is a placeholder until the real
              maison is ready to be named.
            </p>
            <p className="eyebrow" style={{ marginTop: "1.4rem", color: "var(--champagne)" }}>
              {BRAND.conceptNote}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="site-footer__col-title eyebrow">Explore</p>
            <div className="site-footer__list">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(link.href, -20);
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>

          <div>
            <p className="site-footer__col-title eyebrow">Rituals</p>
            <div className="site-footer__list">
              {SERVICES.slice(0, 5).map((service) => (
                <a
                  key={service.id}
                  href="#booking"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenBooking(service.id);
                  }}
                >
                  {service.title}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="site-footer__col-title eyebrow">Visit</p>
            <div className="site-footer__list">
              <span>{CONTACT.address}</span>
              <span>{CONTACT.phone}</span>
              <span>{CONTACT.instagram}</span>
              <span>{CONTACT.whatsapp}</span>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom eyebrow">
          <span>© {year} Maison Aurelle — Concept</span>
          <span style={{ opacity: 0.7 }}>All details are placeholders</span>
          <button
            type="button"
            className="link-underline eyebrow"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--champagne)" }}
            onClick={() => scrollTo(0)}
            aria-label="Back to top"
          >
            Back to top <ArrowUp size={13} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

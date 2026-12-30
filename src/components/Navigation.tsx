import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, scrollTo, EASE, prefersReducedMotion } from "../lib/motion";
import { BRAND, NAV_LINKS } from "../data/site";
import Magnetic from "./Magnetic";

const MENU_IMAGES = [
  "/images/hero-salon.jpg",
  "/images/service-haircut.jpg",
  "/images/service-colour.jpg",
  "/images/service-bridal.jpg",
  "/images/gallery-beauty.jpg",
  "/images/salon-interior-1.jpg",
];

interface NavigationProps {
  revealed: boolean;
  onOpenBooking: (serviceId?: string) => void;
}

export default function Navigation({ revealed, onOpenBooking }: NavigationProps) {
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [menuIdx, setMenuIdx] = useState(0);
  const nav = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 70);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Entrance animation once the preloader lifts
  useEffect(() => {
    if (!revealed || !nav.current) return;
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      nav.current.querySelectorAll("[data-nav-item]"),
      { opacity: 0, y: -16 },
      { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: EASE.expo, delay: 0.25 }
    );
  }, [revealed]);

  // Active section indicator
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    NAV_LINKS.forEach(({ href }) => {
      const el = document.querySelector(href);
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (self.isActive) setActive(href);
          },
        })
      );
    });
    return () => triggers.forEach((t) => t.kill());
  }, []);

  // Champagne scroll-progress hairline
  useEffect(() => {
    if (!progressRef.current) return;
    const tween = gsap.to(progressRef.current, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  // Full-screen mobile menu animation
  useEffect(() => {
    if (!menu.current) return;
    const items = menu.current.querySelectorAll(".mobile-menu__link");
    const foot = menu.current.querySelectorAll("[data-menu-foot]");
    if (prefersReducedMotion()) {
      gsap.set(menu.current, { clipPath: menuOpen ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
      return;
    }
    const tl = gsap.timeline();
    if (menuOpen) {
      document.body.classList.add("is-locked");
      tl.set(menu.current, { visibility: "visible" })
        .to(menu.current, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.85,
          ease: EASE.inOut,
        })
        .fromTo(
          items,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.065, ease: EASE.expo },
          "-=0.35"
        )
        .fromTo(
          foot,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: EASE.power },
          "-=0.45"
        );
    } else {
      document.body.classList.remove("is-locked");
      tl.to(items, { yPercent: -60, opacity: 0, duration: 0.35, stagger: 0.02, ease: "power2.in" })
        .to(menu.current, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.7,
          ease: EASE.inOut,
        })
        .set(menu.current, { visibility: "hidden" });
    }
    return () => {
      tl.kill();
      document.body.classList.remove("is-locked");
    };
  }, [menuOpen]);

  const go = (href: string) => {
    setMenuOpen(false);
    window.setTimeout(() => scrollTo(href, -20), menuOpen ? 380 : 0);
  };

  return (
    <>
      <header
        ref={nav}
        className={`site-nav${solid && !menuOpen ? " is-solid" : ""}`}
        style={{ color: menuOpen ? "#F5F0E8" : undefined, background: menuOpen ? "transparent" : undefined }}
      >
        <div className="shell site-nav__inner">
          <a
            href="#top"
            className="brand"
            data-nav-item
            data-cursor="TOP"
            aria-label="Maison Aurelle — back to top"
            onClick={(e) => {
              e.preventDefault();
              go("#top");
            }}
          >
            <span className="brand__main">{BRAND.name}</span>
            <span className="brand__sub">Maison de Beauté</span>
          </a>

          <nav className="site-nav__links" aria-label="Main navigation">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                data-nav-item
                data-cursor="GO"
                className={`site-nav__link link-underline${active === href ? " is-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(href);
                }}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="site-nav__right" data-nav-item>
            <Magnetic strength={0.22}>
              <button
                type="button"
                className="btn btn--light site-nav__cta"
                data-cursor="BOOK"
                onClick={() => onOpenBooking()}
              >
                <span className="btn__text">Reserve</span>
                <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
              </button>
            </Magnetic>
            <button
              type="button"
              className={`nav-toggle${menuOpen ? " is-open" : ""}`}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="site-nav__progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </header>

      <div ref={menu} className={`mobile-menu${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="mobile-menu__visual" aria-hidden="true">
          {MENU_IMAGES.map((src, i) => (
            <img key={src} src={src} alt="" loading="lazy" className={i === menuIdx ? "is-on" : ""} />
          ))}
        </div>
        <nav className="mobile-menu__list" aria-label="Mobile navigation">
          {NAV_LINKS.map(({ label, href }, i) => (
            <div className="mobile-menu__item" key={href}>
              <a
                href={href}
                className="mobile-menu__link"
                tabIndex={menuOpen ? 0 : -1}
                onMouseEnter={() => setMenuIdx(i)}
                onClick={(e) => {
                  e.preventDefault();
                  go(href);
                }}
              >
                <span className="mobile-menu__num">0{i + 1}</span>
                <span>{label}</span>
              </a>
            </div>
          ))}
        </nav>

        <div className="mobile-menu__foot">
          <p className="eyebrow" data-menu-foot>
            {BRAND.conceptNote}
          </p>
          <button
            type="button"
            className="btn btn--solid-light"
            data-menu-foot
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => {
              setMenuOpen(false);
              onOpenBooking();
            }}
          >
            <span className="btn__text">Reserve Your Experience</span>
            <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </>
  );
}

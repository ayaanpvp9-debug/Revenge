import { useEffect, useRef } from "react";
import { ArrowUpRight, AtSign, CalendarCheck, MapPin, MessageCircle } from "lucide-react";
import { gsap, prefersReducedMotion, scrollTo } from "../lib/motion";
import { CONTACT, GOOGLE_MAPS_EMBED_URL, WHATSAPP_NUMBER } from "../data/site";
import SplitText from "../components/SplitText";
import Magnetic from "../components/Magnetic";

function whatsappGeneralUrl(): string {
  const text = encodeURIComponent("Hello Maison Aurelle, I would like to enquire about an appointment.");
  return WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`
    : `https://api.whatsapp.com/send?text=${text}`;
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const heading = root.current?.querySelector(".contact__heading");
      if (heading) {
        gsap.fromTo(
          heading.querySelectorAll("[data-char]"),
          { yPercent: 118, opacity: 0, filter: "blur(12px)" },
          {
            yPercent: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            stagger: 0.022,
            ease: "expo.out",
            clearProps: "filter",
            scrollTrigger: { trigger: heading, start: "top 86%", once: true },
          }
        );
      }

      const rows = root.current?.querySelectorAll("[data-contact-row]");
      if (rows) {
        gsap.fromTo(
          rows,
          { y: 26, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.95,
            stagger: 0.09,
            ease: "expo.out",
            clearProps: "filter",
            scrollTrigger: { trigger: ".contact__rows", start: "top 88%", once: true },
          }
        );
      }

      const map = root.current?.querySelector(".contact__map");
      if (map) {
        gsap.fromTo(
          map,
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "power3.inOut",
            scrollTrigger: { trigger: map, start: "top 88%", once: true },
          }
        );
      }
    }, root);
    return () => ctx.revert();
  }, []);

  const mapsSearch = "https://www.google.com/maps/search/?api=1&query=Maison+Aurelle+salon";

  return (
    <section className="section section--ivory contact" id="contact" ref={root} aria-label="Visit the maison">
      <div className="shell">
        <div className="contact__actions">
          <a
            className="contact-card"
            href={mapsSearch}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="OPEN"
          >
            <span className="contact-card__icon" aria-hidden="true">
              <MapPin size={18} strokeWidth={1.5} />
            </span>
            <span className="contact-card__title">Get Directions</span>
            <span className="contact-card__note">Find us on Google Maps</span>
          </a>

          <a
            className="contact-card"
            href={whatsappGeneralUrl()}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="OPEN"
          >
            <span className="contact-card__icon" aria-hidden="true">
              <MessageCircle size={18} strokeWidth={1.5} />
            </span>
            <span className="contact-card__title">WhatsApp Us</span>
            <span className="contact-card__note">Chat with the salon</span>
          </a>

          <button
            type="button"
            className="contact-card"
            data-cursor="BOOK"
            onClick={() => scrollTo("#booking", -10)}
          >
            <span className="contact-card__icon" aria-hidden="true">
              <CalendarCheck size={18} strokeWidth={1.5} />
            </span>
            <span className="contact-card__title">Book Appointment</span>
            <span className="contact-card__note">Reserve in under a minute</span>
          </button>

          <span className="contact-card contact-card--static">
            <span className="contact-card__icon" aria-hidden="true">
              <AtSign size={18} strokeWidth={1.5} />
            </span>
            <span className="contact-card__title">Instagram</span>
            <span className="contact-card__note">{CONTACT.instagram} · placeholder</span>
          </span>
        </div>

        <div className="contact__grid">
          <div>
            <div className="section-index eyebrow">
              <span className="section-index__num">08</span>
              <span className="eyebrow-rule">Visit</span>
            </div>
            <SplitText
              lines={["Step into", "something", "beautiful."]}
              as="h2"
              className="contact__heading"
              italicWords={["beautiful."]}
            />

            <div className="contact__rows">
              <div className="contact__row" data-contact-row>
                <span className="contact__row-label">Address</span>
                <span className="contact__row-value">{CONTACT.address}</span>
              </div>
              <div className="contact__row" data-contact-row>
                <span className="contact__row-label">Telephone</span>
                <span className="contact__row-value">{CONTACT.phone}</span>
              </div>
              <div className="contact__row" data-contact-row>
                <span className="contact__row-label">Hours</span>
                <span className="contact__row-value">
                  {CONTACT.hours.map(([day, hours]) => (
                    <span key={day} style={{ display: "block" }}>
                      {day} — {hours}
                    </span>
                  ))}
                </span>
              </div>
              <div className="contact__row" data-contact-row>
                <span className="contact__row-label">Instagram</span>
                <span className="contact__row-value">{CONTACT.instagram} · placeholder</span>
              </div>
              <div className="contact__row" data-contact-row>
                <span className="contact__row-label">WhatsApp</span>
                <span className="contact__row-value">
                  <a
                    className="link-underline"
                    href={whatsappGeneralUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN"
                  >
                    {CONTACT.whatsapp}
                  </a>
                </span>
              </div>
            </div>
          </div>

          <div>
            {GOOGLE_MAPS_EMBED_URL ? (
              <iframe
                title="Maison Aurelle location on Google Maps"
                src={GOOGLE_MAPS_EMBED_URL}
                style={{ width: "100%", minHeight: "clamp(24rem, 42vw, 38rem)", border: "1px solid var(--line-dark)" }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="contact__map" role="img" aria-label="Map placeholder — add the salon address to show a live map">
                <div className="contact__map-grid" aria-hidden="true" />
                <div className="contact__map-ring" aria-hidden="true" />
                <MapPin className="contact__map-pin" size={26} strokeWidth={1.25} aria-hidden="true" />
                <p className="contact__map-note body-copy" style={{ color: "rgba(36,28,25,0.75)" }}>
                  Google Maps placeholder. Add the studio&apos;s real address and map
                  embed URL in <code>src/data/site.ts</code> to place the maison here.
                </p>
                <span className="contact__map-code">Lat — · Lon — · Concept Placeholder</span>
              </div>
            )}

            <div style={{ marginTop: "1.6rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
              <Magnetic strength={0.2}>
                <a
                  className="btn btn--dark"
                  href={mapsSearch}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="OPEN"
                >
                  <span className="btn__text">Find us on Google Maps</span>
                  <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
                </a>
              </Magnetic>
              <a
                className="btn btn--dark"
                href={whatsappGeneralUrl()}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
              >
                <span className="btn__text">Message on WhatsApp</span>
                <ArrowUpRight className="btn__icon" size={13} strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

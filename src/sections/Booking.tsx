import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, MessageCircle, RotateCcw } from "lucide-react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { BOOKING_STYLISTS, SERVICES, TIME_SLOTS, WHATSAPP_NUMBER } from "../data/site";
import SplitText from "../components/SplitText";

const STEPS = [
  { num: "01", label: "Choose your ritual" },
  { num: "02", label: "Specialist, date & time" },
  { num: "03", label: "Your details" },
  { num: "04", label: "Review & send" },
];

type Stage = 0 | 1 | 2 | 3 | 4; // 4 = request prepared

interface BookingProps {
  requestedServiceId: string | null;
  requestKey: number;
}

function whatsappUrl(message: string): string {
  const text = encodeURIComponent(message);
  return WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`
    : `https://api.whatsapp.com/send?text=${text}`;
}

function todayISO(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export default function Booking({ requestedServiceId, requestKey }: BookingProps) {
  const [stage, setStage] = useState<Stage>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [serviceId, setServiceId] = useState<string>("");
  const [stylistId, setStylistId] = useState<string>(BOOKING_STYLISTS[0].id);
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const panelStage = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const bandImg = useRef<HTMLImageElement>(null);
  const firstRequest = useRef(true);

  // External "Reserve this ritual" requests preselect the service
  useEffect(() => {
    if (firstRequest.current) {
      firstRequest.current = false;
      if (requestedServiceId) setServiceId(requestedServiceId);
      return;
    }
    if (requestedServiceId) {
      setServiceId(requestedServiceId);
      setDirection(1);
      setStage(0);
      setErrors({});
    }
  }, [requestKey, requestedServiceId]);

  // Directional blur transition between steps
  // Finale band: parallax photograph + kinetic headline (Scene 06 invitation)
  useEffect(() => {
    if (!bandRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (bandImg.current) {
        gsap.fromTo(
          bandImg.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: bandRef.current, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      }
      const chars = bandRef.current?.querySelectorAll("[data-char]");
      if (chars && chars.length) {
        gsap.fromTo(
          chars,
          { yPercent: 118, opacity: 0, filter: "blur(12px)" },
          {
            yPercent: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            stagger: 0.022,
            ease: "expo.out",
            clearProps: "filter",
            scrollTrigger: { trigger: bandRef.current, start: "top 82%", once: true },
          }
        );
      }
    }, bandRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!panelStage.current || prefersReducedMotion()) return;
    gsap.fromTo(
      panelStage.current,
      {
        opacity: 0,
        y: 26,
        clipPath: direction === 1 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)",
      },
      {
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.85,
        ease: "expo.out",
        clearProps: "clipPath,filter",
      }
    );
  }, [stage, direction]);

  const service = useMemo(() => SERVICES.find((s) => s.id === serviceId) ?? null, [serviceId]);
  const stylist = useMemo(
    () => BOOKING_STYLISTS.find((s) => s.id === stylistId) ?? BOOKING_STYLISTS[0],
    [stylistId]
  );

  const formattedDate = useMemo(() => {
    if (!date) return "—";
    const d = new Date(`${date}T12:00:00`);
    return Number.isNaN(d.getTime())
      ? date
      : d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }, [date]);

  const requestMessage = useMemo(() => {
    const lines = [
      "Hello Maison Aurelle, I would like to request an appointment.",
      service ? `Ritual: ${service.title}` : "Ritual: to be discussed",
      `Specialist: ${stylist.name}`,
      `Preferred date: ${formattedDate}`,
      `Preferred time: ${time || "to be discussed"}`,
      name ? `Name: ${name}` : null,
      phone ? `Contact: ${phone}` : null,
      notes ? `Notes: ${notes}` : null,
      reference ? `Request reference: ${reference}` : null,
    ].filter(Boolean);
    return lines.join("\n");
  }, [service, stylist, formattedDate, time, name, phone, notes, reference]);

  const dateOptions = useMemo(() => {
    const pad = (n: number) => String(n).padStart(2, "0");
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return {
        value: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        dow: d.toLocaleDateString("en-IN", { weekday: "short" }),
        day: d.getDate(),
        mon: d.toLocaleDateString("en-IN", { month: "short" }),
      };
    });
  }, []);

  const validateStage = (): boolean => {
    const next: Record<string, string> = {};
    if (stage === 0 && !serviceId) next.service = "Please choose a ritual to continue.";
    if (stage === 1) {
      if (!date) next.date = "Please choose a preferred date.";
      else if (date < todayISO()) next.date = "That date is in the past — please choose a future date.";
      if (!time) next.time = "Please select a preferred time.";
    }
    if (stage === 2) {
      if (name.trim().length < 2) next.name = "Please enter your name.";
      const digits = phone.replace(/[^\d]/g, "");
      if (digits.length < 7) next.phone = "Please enter a valid contact number.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const next = () => {
    if (!validateStage()) return;
    setDirection(1);
    setStage((s) => Math.min(3, s + 1) as Stage);
  };

  const back = () => {
    setDirection(-1);
    setErrors({});
    setStage((s) => Math.max(0, s - 1) as Stage);
  };

  const prepareRequest = () => {
    if (!validateStage() || submitting) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const code = `AUR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      setReference(code);
      setSubmitting(false);
      setDirection(1);
      setStage(4);
    }, 1400);
  };

  const reset = () => {
    setDirection(-1);
    setStage(0);
    setErrors({});
    setReference("");
    setDate("");
    setTime("");
    setNotes("");
  };

  const openWhatsApp = () => {
    const url = whatsappUrl(requestMessage);
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      setErrors({ whatsapp: "Your browser blocked the WhatsApp window. Please allow pop-ups, or copy the summary above." });
    }
  };

  return (
    <section className="section section--espresso booking" id="booking" aria-label="Reserve an appointment">
      <div className="shell">
        <div className="finale-band" ref={bandRef}>
          <img
            ref={bandImg}
            src="/images/finale.jpg"
            alt="Editorial beauty campaign — flowing champagne silk in golden backlight"
            loading="lazy"
          />
          <div className="finale-band__veil" aria-hidden="true" />
          <div className="finale-band__overlay">
            <div>
              <span className="eyebrow eyebrow--champagne">Scene Six — The Final Invitation</span>
              <SplitText
                lines={["Your moment", "awaits."]}
                as="h2"
                className="finale-band__title"
                italicWords={["awaits."]}
              />
            </div>
          </div>
        </div>

        <div className="booking__layout">
          <aside className="booking__aside">
            <div>
              <div className="section-index eyebrow">
                <span className="section-index__num">07</span>
                <span className="eyebrow-rule">Reservations</span>
              </div>
              <SplitText
                lines={["Reserve", "your experience"]}
                as="h2"
                className="booking__heading"
                italicWords={["experience"]}
              />
              <p className="body-copy" style={{ color: "rgba(245,240,232,0.72)", maxWidth: "42ch" }}>
                Compose your appointment in four quiet steps, then send it to the
                maison directly over WhatsApp. Nothing is held or charged here —
                the salon confirms personally.
              </p>

              <div className="booking__steps" aria-hidden="true">
                {STEPS.map((s, i) => (
                  <div
                    key={s.num}
                    className={`booking__step-label eyebrow${stage === i ? " is-active" : stage > i ? " is-done" : ""}`}
                  >
                    <span className="booking__step-num">{s.num}</span>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button type="button" className="booking__whatsapp eyebrow" onClick={openWhatsApp}>
                <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>Prefer WhatsApp? Start there</span>
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <p style={{ fontSize: "0.78rem", color: "rgba(245,240,232,0.5)", marginTop: "0.9rem", lineHeight: 1.7 }}>
                {WHATSAPP_NUMBER
                  ? "Opens WhatsApp with your request pre-written."
                  : "Placeholder — add the salon's WhatsApp number in src/data/site.ts. Opens WhatsApp's contact picker with your request pre-written."}
              </p>
            </div>
          </aside>

          <div className="booking__panel">
            <div className="booking__stage" ref={panelStage}>
              {stage === 0 && (
                <>
                  <h3 className="booking__stage-title">Choose your ritual</h3>
                  <p className="booking__stage-sub eyebrow">Step 01 — Eight ceremonies</p>
                  <div className="booking__grid" role="radiogroup" aria-label="Choose a service">
                    {SERVICES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={serviceId === s.id}
                        className={`booking__option${serviceId === s.id ? " is-selected" : ""}`}
                        onClick={() => {
                          setServiceId(s.id);
                          setErrors((e) => ({ ...e, service: "" }));
                        }}
                      >
                        <span className="booking__option-name">{s.title}</span>
                        <span className="booking__option-meta">
                          {s.num} · {s.duration}
                        </span>
                      </button>
                    ))}
                  </div>
                  {errors.service && <p className="booking__error" role="alert" style={{ marginTop: "1rem" }}>{errors.service}</p>}
                </>
              )}

              {stage === 1 && (
                <>
                  <h3 className="booking__stage-title">Specialist, date &amp; time</h3>
                  <p className="booking__stage-sub eyebrow">Step 02 — Who &amp; when</p>

                  <div className="booking__grid" role="radiogroup" aria-label="Choose a specialist" style={{ marginBottom: "1.8rem" }}>
                    {BOOKING_STYLISTS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={stylistId === s.id}
                        className={`booking__option${stylistId === s.id ? " is-selected" : ""}`}
                        onClick={() => setStylistId(s.id)}
                      >
                        <span className="booking__option-name">{s.name}</span>
                        <span className="booking__option-meta">{s.note}</span>
                      </button>
                    ))}
                  </div>

                  <div className="booking__field">
                    <span className="booking__label" id="booking-date-label">
                      Preferred date — next two weeks
                    </span>
                    <div className="booking__dates" role="radiogroup" aria-labelledby="booking-date-label">
                      {dateOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={date === opt.value}
                          className={`booking__date-chip${date === opt.value ? " is-selected" : ""}`}
                          onClick={() => {
                            setDate(opt.value);
                            setErrors((er) => ({ ...er, date: "" }));
                          }}
                        >
                          <span className="booking__date-dow">{opt.dow}</span>
                          <span className="booking__date-day">{opt.day}</span>
                          <span className="booking__date-mon">{opt.mon}</span>
                        </button>
                      ))}
                    </div>
                    {errors.date && (
                      <span className="booking__error" role="alert">
                        {errors.date}
                      </span>
                    )}
                  </div>

                  <div className="booking__field">
                    <span className="booking__label" id="booking-time-label">Preferred time</span>
                    <div className="booking__times" role="radiogroup" aria-labelledby="booking-time-label">
                      {TIME_SLOTS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          role="radio"
                          aria-checked={time === t}
                          className={`booking__time${time === t ? " is-selected" : ""}`}
                          onClick={() => {
                            setTime(t);
                            setErrors((er) => ({ ...er, time: "" }));
                          }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    {errors.time && <span className="booking__error" role="alert">{errors.time}</span>}
                  </div>
                </>
              )}

              {stage === 2 && (
                <>
                  <h3 className="booking__stage-title">Your details</h3>
                  <p className="booking__stage-sub eyebrow">Step 03 — So we can reach you</p>

                  <div className="booking__field">
                    <label className="booking__label" htmlFor="booking-name">Full name</label>
                    <input
                      id="booking-name"
                      className={`booking__input${errors.name ? " is-invalid" : ""}`}
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrors((er) => ({ ...er, name: "" }));
                      }}
                    />
                    {errors.name && <span className="booking__error" role="alert">{errors.name}</span>}
                  </div>

                  <div className="booking__field">
                    <label className="booking__label" htmlFor="booking-phone">Contact number</label>
                    <input
                      id="booking-phone"
                      className={`booking__input${errors.phone ? " is-invalid" : ""}`}
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 ·····"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setErrors((er) => ({ ...er, phone: "" }));
                      }}
                    />
                    {errors.phone && <span className="booking__error" role="alert">{errors.phone}</span>}
                  </div>

                  <div className="booking__field">
                    <label className="booking__label" htmlFor="booking-notes">Notes for your specialist · optional</label>
                    <textarea
                      id="booking-notes"
                      className="booking__input"
                      rows={3}
                      placeholder="Hair history, inspiration, sensitivities…"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      style={{ resize: "vertical" }}
                    />
                  </div>
                </>
              )}

              {stage === 3 && (
                <>
                  <h3 className="booking__stage-title">Review your request</h3>
                  <p className="booking__stage-sub eyebrow">Step 04 — Almost there</p>

                  <div className="booking__summary">
                    <div className="booking__summary-row"><span>Ritual</span><span>{service?.title ?? "—"}</span></div>
                    <div className="booking__summary-row"><span>Specialist</span><span>{stylist.name}</span></div>
                    <div className="booking__summary-row"><span>Date</span><span>{formattedDate}</span></div>
                    <div className="booking__summary-row"><span>Time</span><span>{time || "—"}</span></div>
                    <div className="booking__summary-row"><span>Name</span><span>{name}</span></div>
                    <div className="booking__summary-row"><span>Contact</span><span>{phone}</span></div>
                    {notes && <div className="booking__summary-row"><span>Notes</span><span>{notes}</span></div>}
                  </div>

                  <p className="booking__notice">
                    This concept site has no booking backend, so submitting prepares
                    your request here — it does not reserve an appointment. Send it
                    over WhatsApp (or contact the salon directly) and the maison
                    will confirm personally.
                  </p>
                </>
              )}

              {stage === 4 && (
                <>
                  <span className="booking__success-mark" aria-hidden="true">
                    <Check size={20} strokeWidth={1.5} />
                  </span>
                  <h3 className="booking__stage-title">Your request is prepared</h3>
                  <p className="booking__stage-sub eyebrow">
                    Reference {reference} · Demo — not a confirmed booking
                  </p>

                  <div className="booking__summary">
                    <div className="booking__summary-row"><span>Ritual</span><span>{service?.title ?? "—"}</span></div>
                    <div className="booking__summary-row"><span>Specialist</span><span>{stylist.name}</span></div>
                    <div className="booking__summary-row"><span>Date</span><span>{formattedDate}</span></div>
                    <div className="booking__summary-row"><span>Time</span><span>{time || "—"}</span></div>
                    <div className="booking__summary-row"><span>Reference</span><span>{reference}</span></div>
                  </div>

                  <p className="booking__notice">
                    To make this a real reservation, send the prepared request via
                    WhatsApp below. The salon will reply to confirm availability —
                    please do not treat this screen as a confirmed appointment.
                  </p>
                  {errors.whatsapp && <p className="booking__error" role="alert" style={{ marginBottom: "1rem" }}>{errors.whatsapp}</p>}
                </>
              )}
            </div>

            <div className="booking__nav">
              {stage < 4 ? (
                <>
                  <button
                    type="button"
                    className="btn btn--light"
                    onClick={back}
                    disabled={stage === 0 || submitting}
                    style={{ opacity: stage === 0 ? 0.35 : 1, pointerEvents: stage === 0 ? "none" : "auto" }}
                  >
                    <ArrowLeft className="btn__icon" size={13} strokeWidth={1.5} />
                    <span className="btn__text">Back</span>
                  </button>

                  {stage < 3 ? (
                    <button type="button" className="btn btn--solid-light" onClick={next}>
                      <span className="btn__text">Continue</span>
                      <ArrowRight className="btn__icon" size={13} strokeWidth={1.5} />
                    </button>
                  ) : (
                    <button type="button" className="btn btn--solid-light" onClick={prepareRequest} disabled={submitting} aria-live="polite">
                      {submitting ? (
                        <>
                          <span className="booking__spinner" aria-hidden="true" />
                          <span className="btn__text">Preparing…</span>
                        </>
                      ) : (
                        <>
                          <span className="btn__text">Prepare my request</span>
                          <ArrowRight className="btn__icon" size={13} strokeWidth={1.5} />
                        </>
                      )}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button type="button" className="btn btn--light" onClick={reset}>
                    <RotateCcw className="btn__icon" size={13} strokeWidth={1.5} />
                    <span className="btn__text">New request</span>
                  </button>
                  <button type="button" className="btn btn--solid-light" onClick={openWhatsApp}>
                    <MessageCircle className="btn__icon" size={14} strokeWidth={1.5} />
                    <span className="btn__text">Send via WhatsApp</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

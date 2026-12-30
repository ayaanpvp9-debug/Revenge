import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, setLenis, scrollTo, prefersReducedMotion } from "./lib/motion";
import MotionFilters from "./components/MotionFilters";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import Navigation from "./components/Navigation";
import Hero from "./sections/Hero";
import BrandStory from "./sections/BrandStory";
import About from "./sections/About";
import Services from "./sections/Services";
import Gallery from "./sections/Gallery";
import Experts from "./sections/Experts";
import Experience from "./sections/Experience";
import Testimonials from "./sections/Testimonials";
import Booking from "./sections/Booking";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import Marquee from "./components/Marquee";
import { SERVICES } from "./data/site";

export default function App() {
  const [revealed, setRevealed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [bookingServiceId, setBookingServiceId] = useState<string | null>(null);
  const [bookingRequestKey, setBookingRequestKey] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);

  // Lenis smooth scroll synced with GSAP's ticker + ScrollTrigger
  useEffect(() => {
    if (prefersReducedMotion()) {
      setLenis(null);
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  // Lock scroll while the preloader is on screen
  useEffect(() => {
    document.body.classList.toggle("is-locked", !revealed);
    if (revealed) {
      lenisRef.current?.start();
    } else {
      lenisRef.current?.stop();
    }
    return () => document.body.classList.remove("is-locked");
  }, [revealed]);

  // Recalculate triggers once everything (fonts/images) has settled
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    const t1 = window.setTimeout(refresh, 700);
    const t2 = window.setTimeout(refresh, 2200);
    window.addEventListener("load", refresh);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("load", refresh);
    };
  }, [loaded]);

  const handleReveal = useCallback(() => setRevealed(true), []);
  const handleLoaded = useCallback(() => {
    setLoaded(true);
    setRevealed(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 80);
  }, []);

  const openBooking = useCallback((serviceId?: string) => {
    if (serviceId) setBookingServiceId(serviceId);
    setBookingRequestKey((k) => k + 1);
    window.setTimeout(() => scrollTo("#booking", -10), 60);
  }, []);

  return (
    <>
      <MotionFilters />
      <CustomCursor />
      {!loaded && <Preloader onReveal={handleReveal} onComplete={handleLoaded} />}
      <div className="grain-overlay" aria-hidden="true" />

      <Navigation revealed={revealed} onOpenBooking={openBooking} />

      <main>
        <Hero revealed={revealed} onOpenBooking={openBooking} />
        <BrandStory />
        <Marquee items={["Beauty Is An Art", "Maison Aurelle", "Timeless Elegance", "Contemporary Beauty"]} />
        <About />
        <Services onOpenBooking={openBooking} />
        <Gallery />
        <Experts />
        <Experience />
        <Testimonials />
        <Booking requestedServiceId={bookingServiceId} requestKey={bookingRequestKey} />
        <Contact />
      </main>
      <Marquee
        dark
        label="The rituals"
        items={SERVICES.slice(0, 4).map((s) => s.title)}
      />

      <Footer onOpenBooking={openBooking} />
    </>
  );
}

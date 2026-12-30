import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

// Prevents ScrollTrigger jumps when mobile browser chrome shows/hides
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

export const EASE = {
  expo: "expo.out",
  power: "power3.out",
  inOut: "power3.inOut",
} as const;

let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function scrollTo(target: string | number, offset = 0) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset, duration: 1.35 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: "smooth" });
  } else {
    const el = document.querySelector(target);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isDesktop(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
}

/** Velocity / blur effects are limited to capable desktop hardware. */
export function canUseHeavyMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  if (window.innerWidth < 900) return false;
  if ((navigator.hardwareConcurrency || 4) <= 2) return false;
  return true;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Reusable directional blur-to-focus entrance.
 * Combines directional translation, subtle scale and a blur that resolves to zero.
 */
export function blurToFocus(
  target: gsap.TweenTarget,
  vars: {
    axis?: "x" | "y";
    distance?: number;
    blur?: number;
    scale?: number;
    duration?: number;
    delay?: number;
    ease?: string;
  } = {}
) {
  const {
    axis = "x",
    distance = 70,
    blur = 16,
    scale = 1.06,
    duration = 1.5,
    delay = 0,
    ease = EASE.expo,
  } = vars;

  return gsap.fromTo(
    target,
    {
      opacity: 0,
      filter: `blur(${blur}px)`,
      [axis]: distance,
      scale,
    },
    {
      opacity: 1,
      filter: "blur(0px)",
      [axis]: 0,
      scale: 1,
      duration,
      delay,
      ease,
      clearProps: "filter",
    }
  );
}

/**
 * Velocity-sensitive motion blur bound to ScrollTrigger progress/velocity.
 * Only generates blur during fast motion; settles to perfectly sharp when still.
 */
export function bindVelocityBlur(
  element: HTMLElement,
  options: {
    axis?: "x" | "y";
    maxBlur?: number;
    maxShift?: number;
    sensitivity?: number;
    trigger?: Element | string;
    start?: string;
    end?: string;
    scrub?: boolean | number;
    /** Allow lighter blur on small/touch viewports (still motion-safe gated). */
    allowMobile?: boolean;
  } = {}
): () => void {
  const {
    axis = "y",
    maxBlur = 5,
    maxShift = 30,
    sensitivity = 260,
    trigger = element,
    start = "top bottom",
    end = "bottom top",
    scrub = true,
    allowMobile = false,
  } = options;

  if (allowMobile) {
    if (prefersReducedMotion() || (navigator.hardwareConcurrency || 4) <= 2) return () => {};
  } else if (!canUseHeavyMotion()) {
    return () => {};
  }

  const state = { blur: 0, shift: 0, scale: 1 };
  const apply = () => {
    element.style.setProperty("--mb", `${state.blur.toFixed(2)}px`);
    const tx = axis === "x" ? state.shift : 0;
    const ty = axis === "y" ? state.shift : 0;
    element.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${(state.scale * 1.08).toFixed(4)})`;
  };

  const blurTo = gsap.quickTo(state, "blur", {
    duration: 0.5,
    ease: "power3.out",
    onUpdate: apply,
  });
  const shiftTo = gsap.quickTo(state, "shift", {
    duration: 0.55,
    ease: "power3.out",
    onUpdate: apply,
  });
  const scaleTo = gsap.quickTo(state, "scale", {
    duration: 0.6,
    ease: "power3.out",
    onUpdate: apply,
  });

  const st = ScrollTrigger.create({
    trigger,
    start,
    end,
    scrub,
    onUpdate: (self) => {
      const v = self.getVelocity() / sensitivity;
      const magnitude = clamp(Math.abs(v), 0, maxBlur);
      blurTo(magnitude);
      shiftTo(clamp(v * (maxShift / maxBlur), -maxShift, maxShift));
      scaleTo(1 + magnitude * 0.006);
    },
  });

  return () => {
    st.kill();
    blurTo.tween?.kill();
    shiftTo.tween?.kill();
    scaleTo.tween?.kill();
    element.style.removeProperty("--mb");
    element.style.transform = "";
  };
}

/** Magnetic attraction for selected buttons / links. */
export function bindMagnetic(element: HTMLElement, strength = 0.28): () => void {
  if (!isDesktop() || prefersReducedMotion()) return () => {};

  const xTo = gsap.quickTo(element, "x", { duration: 0.7, ease: "power3.out" });
  const yTo = gsap.quickTo(element, "y", { duration: 0.7, ease: "power3.out" });

  const onMove = (e: MouseEvent) => {
    const rect = element.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    xTo(dx * strength);
    yTo(dy * strength);
  };
  const onLeave = () => {
    xTo(0);
    yTo(0);
  };

  element.addEventListener("mousemove", onMove);
  element.addEventListener("mouseleave", onLeave);
  return () => {
    element.removeEventListener("mousemove", onMove);
    element.removeEventListener("mouseleave", onLeave);
    gsap.set(element, { x: 0, y: 0 });
  };
}

/** Split an element's characters/word spans with a scroll-triggered blur-to-focus reveal. */
export function revealSplitText(
  container: HTMLElement,
  options: { start?: string; stagger?: number; yPercent?: number; blur?: number } = {}
) {
  const { start = "top 84%", stagger = 0.022, yPercent = 115, blur = 10 } = options;
  const targets = container.querySelectorAll<HTMLElement>("[data-char]");
  if (!targets.length) return;

  if (prefersReducedMotion()) {
    gsap.set(targets, { clearProps: "all" });
    return;
  }

  // Reselected language: squash-and-shear settle (scaleY + skewY resolve with the rise)
  gsap.fromTo(
    targets,
    { yPercent, opacity: 0, filter: `blur(${blur}px)`, skewY: 9, scaleY: 1.22 },
    {
      yPercent: 0,
      opacity: 1,
      filter: "blur(0px)",
      skewY: 0,
      scaleY: 1,
      duration: 1.15,
      stagger,
      ease: EASE.expo,
      clearProps: "filter,transform",
      scrollTrigger: { trigger: container, start, once: true },
    }
  );
}

/** Generic clip-path image reveal with inner scale settle. */
export function revealMaskedImage(container: HTMLElement, start = "top 88%") {
  const inner = container.querySelector<HTMLElement>("img, .img-mask__inner");
  if (prefersReducedMotion()) {
    gsap.set(container, { clipPath: "inset(0% 0% 0% 0%)" });
    if (inner) gsap.set(inner, { scale: 1 });
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: { trigger: container, start, once: true },
  });
  // Reselected language: horizontal curtain wipe, image drifts against it
  tl.fromTo(
    container,
    { clipPath: "inset(0% 0% 0% 100%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.35, ease: EASE.inOut }
  );
  if (inner) {
    tl.fromTo(
      inner,
      { scale: 1.22, xPercent: -7 },
      { scale: 1.08, xPercent: 0, duration: 1.7, ease: EASE.expo },
      0
    );
  }
}

/** Parallax an element inside a scroll range (transform only). */
export function bindParallax(
  element: HTMLElement,
  amount: number,
  trigger: Element | string = element.parentElement || element
) {
  if (prefersReducedMotion()) return () => {};
  const tween = gsap.fromTo(
    element,
    { yPercent: -amount },
    {
      yPercent: amount,
      ease: "none",
      scrollTrigger: {
        trigger,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    }
  );
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

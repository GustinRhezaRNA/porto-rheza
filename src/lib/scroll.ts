import type Lenis from "lenis";

// Shared scroll velocity store so non-React consumers (3D scenes, marquee)
// can react smoothly to scroll momentum without causing React re-renders.
export const scrollMotion = {
  velocity: 0,
  progress: 0,
  y: 0,
};

let activeLenis: Lenis | null = null;

export function setActiveLenis(instance: Lenis | null): void {
  activeLenis = instance;
}

export function getActiveLenis(): Lenis | null {
  return activeLenis;
}

export function scrollToTarget(target: string | number) {
  if (typeof target === "string" && target.startsWith("#")) {
    scrollToHashId(target.slice(1));
    return;
  }
  if (activeLenis) {
    activeLenis.scrollTo(target, { duration: 1.05 });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: "smooth" });
  }
}

// Resolves hash targets reliably across desktop sticky zones and mobile layouts
// (e.g. `#work` resolves to the non-sticky desktop anchor or `#work-mobile` on < lg).
export function scrollToHashId(id: string): boolean {
  if (id === "home") {
    scrollToTarget(0);
    return true;
  }

  let el = document.getElementById(id);
  if (id === "work" && (!el || el.offsetParent === null)) {
    el = document.getElementById("work-mobile");
  }
  if (!el) return false;

  const offset = id === "work" ? 0 : -12;
  if (activeLenis) {
    activeLenis.scrollTo(el, { duration: 1.0, offset });
  } else {
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
    window.scrollTo({ top, behavior: "smooth" });
  }
  return true;
}

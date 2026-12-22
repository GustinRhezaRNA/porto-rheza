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
  if (activeLenis) {
    activeLenis.scrollTo(target, { duration: 1.05 });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: "smooth" });
  }
}

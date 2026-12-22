// Shared client-side WebGL, device, and 3D readiness utilities.
// Safe to import in prerendered route modules — every DOM/window check is
// guarded behind `typeof window !== "undefined"` or called inside effects.

export const SCENE3D_READY_EVENT = "scene3d:ready";

declare global {
  interface Window {
    __grScene3DReady?: boolean;
  }
}

export function isWebGLSupported(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    // Release the probe context immediately so we don't consume a WebGL slot.
    const loseExt = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    loseExt?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
    window.matchMedia("(max-width: 767px)").matches
  );
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function markScene3DReady(): void {
  if (typeof window === "undefined") return;
  if (window.__grScene3DReady) return;
  window.__grScene3DReady = true;
  window.dispatchEvent(new Event(SCENE3D_READY_EVENT));
}

export function waitForScene3DReady(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (
    window.__grScene3DReady ||
    !window.matchMedia("(min-width: 1024px)").matches ||
    !isWebGLSupported() ||
    prefersReducedMotion()
  ) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.addEventListener(SCENE3D_READY_EVENT, () => resolve(), { once: true });
  });
}

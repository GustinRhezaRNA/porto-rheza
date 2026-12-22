import { AnimatePresence, m, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type Variant = "default" | "link" | "view" | "hover" | "text";

const RING_STYLE: Record<Variant, { width: number; height: number; radius: number }> = {
  default: { width: 28, height: 28, radius: 999 },
  hover: { width: 46, height: 46, radius: 999 },
  link: { width: 58, height: 58, radius: 999 },
  view: { width: 88, height: 88, radius: 999 },
  text: { width: 3, height: 28, radius: 2 },
};

const DOT_HIDDEN: Variant[] = ["link", "view", "text"];

// Free-following custom cursor: smoothly expands/morphs on interactive targets
// WITHOUT snapping or getting stuck to element centers.
const Cursor = () => {
  const [fine, setFine] = useState(false);
  const [variant, setVariant] = useState<Variant>("default");
  const [label, setLabel] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 420, damping: 32, mass: 0.45 });
  const ringY = useSpring(y, { stiffness: 420, damping: 32, mass: 0.45 });

  const activeElRef = useRef<Element | null>(null);

  useEffect(() => {
    const pointerMq = window.matchMedia("(pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setFine(pointerMq.matches && !reduceMq.matches);
    update();
    pointerMq.addEventListener("change", update);
    reduceMq.addEventListener("change", update);
    return () => {
      pointerMq.removeEventListener("change", update);
      reduceMq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!fine) return;

    const resetState = () => {
      activeElRef.current = null;
      setVariant("default");
      setLabel(null);
      setPressed(false);
    };

    const syncTarget = (target: Element | null) => {
      const matched = target?.closest<HTMLElement>("[data-cursor]") ?? null;
      if (matched !== activeElRef.current) {
        activeElRef.current = matched;
        if (matched) {
          const v = matched.dataset.cursor as Variant;
          setVariant(v in RING_STYLE ? v : "default");
          setLabel(matched.dataset.cursorLabel ?? null);
        } else {
          setVariant("default");
          setLabel(null);
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      // Always track raw pointer position directly — never lock to an element center
      x.set(e.clientX);
      y.set(e.clientY);
      syncTarget(e.target as Element | null);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    // Clear hover expansion if the page scrolls out from under a stationary pointer
    const onScroll = () => {
      const cx = x.get();
      const cy = y.get();
      if (cx < 0 || cy < 0) return;
      const under = document.elementFromPoint(cx, cy);
      syncTarget(under);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerleave", resetState);
    window.addEventListener("blur", resetState);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerleave", resetState);
      window.removeEventListener("blur", resetState);
    };
  }, [fine, x, y]);

  if (!fine) return null;

  const ring = RING_STYLE[variant];
  const scaleFactor = pressed ? 0.86 : 1;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10001]">
      <m.div
        style={{ x, y }}
        animate={{
          opacity: DOT_HIDDEN.includes(variant) ? 0 : 1,
          scale: pressed ? 0.75 : 1,
        }}
        transition={{ duration: 0.14 }}
        className="absolute left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white mix-blend-difference"
      />
      <m.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: ring.width,
          height: ring.height,
          borderRadius: ring.radius,
          scale: scaleFactor,
        }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-white mix-blend-difference"
      >
        <AnimatePresence>
          {label && (
            <m.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.16 }}
              className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ink"
            >
              {label}
            </m.span>
          )}
        </AnimatePresence>
      </m.div>
    </div>
  );
};

export default Cursor;

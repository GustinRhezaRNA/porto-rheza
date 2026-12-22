import { Suspense, lazy, useEffect, useRef, useState, type RefObject } from "react";
import { useScene3DEnabled } from "./scene3dContext";

const HeroArchitectureScene = lazy(() => import("./HeroArchitectureScene"));
const ServicesStackScene = lazy(() => import("./ServicesStackScene"));
const ProjectPlaneScene = lazy(() => import("./ProjectPlaneScene"));

function useNearViewport(enabled: boolean, rootMargin: string) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!enabled || near) return;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled, near, rootMargin]);

  return { sentinelRef, near };
}

export const Hero3DSlot = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const enabled = useScene3DEnabled();
  if (!enabled) return null;
  return (
    <Suspense fallback={null}>
      <HeroArchitectureScene pointerRef={pointerRef} />
    </Suspense>
  );
};

export const Services3DSlot = ({ activeIndex }: { activeIndex: number }) => {
  const enabled = useScene3DEnabled();
  const { sentinelRef, near } = useNearViewport(enabled, "900px 0px");
  if (!enabled) return null;
  return (
    <div ref={sentinelRef} className="pointer-events-none absolute inset-0 h-full w-full">
      {near && (
        <Suspense fallback={null}>
          <ServicesStackScene activeIndex={activeIndex} />
        </Suspense>
      )}
    </div>
  );
};

export const ProjectPlane3DSlot = ({
  image,
  hoveredRef,
  mouseRef,
}: {
  image: string;
  hoveredRef: RefObject<boolean>;
  mouseRef: RefObject<{ x: number; y: number }>;
}) => {
  const enabled = useScene3DEnabled();
  const { sentinelRef, near } = useNearViewport(enabled, "700px 0px");
  if (!enabled) return null;
  return (
    <div ref={sentinelRef} className="pointer-events-none absolute inset-0 h-full w-full">
      {near && (
        <Suspense fallback={null}>
          <ProjectPlaneScene
            image={image}
            hoveredRef={hoveredRef}
            mouseRef={mouseRef}
          />
        </Suspense>
      )}
    </div>
  );
};

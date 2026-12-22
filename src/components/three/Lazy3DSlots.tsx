import { Suspense, lazy, type RefObject } from "react";
import { useScene3DEnabled } from "./scene3dContext";

const HeroArchitectureScene = lazy(() => import("./HeroArchitectureScene"));
const ServicesStackScene = lazy(() => import("./ServicesStackScene"));
const BlueprintScene = lazy(() => import("./BlueprintScene"));
const ProjectPlaneScene = lazy(() => import("./ProjectPlaneScene"));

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
  if (!enabled) return null;
  return (
    <Suspense fallback={null}>
      <ServicesStackScene activeIndex={activeIndex} />
    </Suspense>
  );
};

export const Blueprint3DSlot = ({
  variant = "matrix",
  pointerRef,
}: {
  variant?: "matrix" | "hub";
  pointerRef?: RefObject<{ x: number; y: number }>;
}) => {
  const enabled = useScene3DEnabled();
  if (!enabled) return null;
  return (
    <Suspense fallback={null}>
      <BlueprintScene variant={variant} pointerRef={pointerRef} />
    </Suspense>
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
  if (!enabled) return null;
  return (
    <Suspense fallback={null}>
      <ProjectPlaneScene
        image={image}
        hoveredRef={hoveredRef}
        mouseRef={mouseRef}
      />
    </Suspense>
  );
};

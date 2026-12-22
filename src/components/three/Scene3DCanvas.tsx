import { View } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { isMobileDevice, markScene3DReady } from "@/lib/webgl";

type Scene3DCanvasProps = {
  onContextLost?: () => void;
};

const Scene3DCanvas = ({ onContextLost }: Scene3DCanvasProps) => {
  // This component is strictly lazy-loaded client-side after mount by
  // Scene3DProvider, so lazy state initializers read browser APIs once.
  const [eventSource] = useState<HTMLElement | undefined>(() =>
    typeof document !== "undefined" ? document.body : undefined,
  );
  const [isMobile] = useState<boolean>(() => isMobileDevice());

  return (
    <Canvas
      className="!fixed !inset-0 !h-screen !w-screen"
      style={{
        pointerEvents: "none",
        zIndex: 12,
        clipPath: "var(--webgl-clip, none)",
        opacity: "var(--webgl-opacity, 1)",
      }}
      eventSource={eventSource}
      eventPrefix="client"
      dpr={isMobile ? 1 : [1, 2]}
      performance={{ min: 0.5 }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      onCreated={({ gl }) => {
        const dom = gl.domElement;
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost?.();
        };
        const handleRestored = () => {
          markScene3DReady();
        };
        dom.addEventListener("webglcontextlost", handleLost, false);
        dom.addEventListener("webglcontextrestored", handleRestored, false);
        markScene3DReady();
      }}
    >
      <View.Port />
    </Canvas>
  );
};

export default Scene3DCanvas;

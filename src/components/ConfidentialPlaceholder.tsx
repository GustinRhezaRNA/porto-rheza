import { Lock } from "lucide-react";
import { useRef } from "react";
import { Blueprint3DSlot } from "@/components/three/Lazy3DSlots";
import { useScene3DEnabled } from "@/components/three/scene3dContext";

type ConfidentialPlaceholderProps = {
  className?: string;
  variant?: "matrix" | "hub";
  caption?: string;
};

const ConfidentialPlaceholder = ({
  className = "",
  variant = "matrix",
  caption,
}: ConfidentialPlaceholderProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scene3DEnabled = useScene3DEnabled();

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerRef.current.y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
  };

  const handleLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <div
      ref={trackRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative flex h-full min-h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-sm border border-line bg-[#dfded8]/70 px-6 text-center transition-colors group-hover:border-ink/35 ${className}`}
    >
      {/* Top encrypted metadata HUD */}
      <div className="pointer-events-none absolute inset-x-4 top-3 z-[14] flex items-center justify-between text-[0.6rem] uppercase tracking-[0.2em] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3 w-3" />
          NDA · Architecture
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink/70">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
          {variant === "matrix" ? "30 Modules · 41 Tables" : "Hub Topology"}
        </span>
      </div>

      {/* Live 3D Encrypted Blueprint via single persistent Canvas */}
      <Blueprint3DSlot variant={variant} pointerRef={pointerRef} />

      {/* Fallback message shown clearly when WebGL is disabled or reduced-motion */}
      {!scene3DEnabled && (
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Lock className="h-6 w-6 text-muted" />
          <p className="eyebrow text-muted">Confidential</p>
          <p className="max-w-[240px] text-xs leading-relaxed text-ink/55">
            {caption ?? "Under NDA : visual preview replaced by abstract topology."}
          </p>
        </div>
      )}

      {/* Bottom caption floating cleanly over WebGL */}
      <div className="pointer-events-none absolute inset-x-4 bottom-3 z-[14] flex items-center justify-between text-[0.6rem] uppercase tracking-[0.18em] text-muted">
        <span>{caption ?? "Encrypted Blueprint Preview"}</span>
        <span className="hidden sm:inline">Move to inspect</span>
      </div>
    </div>
  );
};

export default ConfidentialPlaceholder;

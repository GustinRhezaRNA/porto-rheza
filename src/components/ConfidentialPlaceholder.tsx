import { Lock } from "lucide-react";

type ConfidentialPlaceholderProps = {
  className?: string;
  variant?: "matrix" | "hub";
  caption?: string;
  theme?: "light" | "dark";
};

const SPECS = {
  matrix: {
    eyebrow: "NDA · Enterprise Internal Platform",
    heading: "Modular Operations & Executive Reporting",
    nodes: [
      { k: "Backend", v: "30 NestJS Modules" },
      { k: "Schema", v: "41 Tables · 92 Migrations" },
      { k: "Access", v: "OIDC SSO · Role Inheritance" },
      { k: "Quality", v: "45 CI Spec Suites" },
    ],
  },
  hub: {
    eyebrow: "NDA · Enterprise Governance Platform",
    heading: "Digital Shareholder Meeting (e-RUPS)",
    nodes: [
      { k: "Frontend", v: "React · TypeScript · Vite" },
      { k: "Backend", v: "Laravel Enterprise API" },
      { k: "Flows", v: "Attendance · Quorum · Voting" },
      { k: "Access", v: "Protected Client Build" },
    ],
  },
} as const;

// Clean Swiss typographic architecture card for NDA projects (replaces 3D scene).
const ConfidentialPlaceholder = ({
  className = "",
  variant = "matrix",
  caption,
  theme = "light",
}: ConfidentialPlaceholderProps) => {
  const spec = SPECS[variant];
  const isDark = theme === "dark";

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-6 text-left sm:p-8 ${
        isDark
          ? "bg-[#191916] text-[#e7e6e1]"
          : "bg-[#dcdbd5] text-[#16170f]"
      } ${className}`}
    >
      {/* Top NDA bar */}
      <div
        className={`flex items-center justify-between border-b pb-3 text-[0.62rem] uppercase tracking-[0.2em] ${
          isDark
            ? "border-white/12 text-white/50"
            : "border-ink/15 text-ink/55"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Lock className="h-3 w-3" aria-hidden="true" />
          {spec.eyebrow}
        </span>
        <span className="hidden sm:inline">Preview Restricted</span>
      </div>

      {/* Center crisp architectural spec matrix */}
      <div className="my-auto py-4">
        <p
          className={`display text-xl sm:text-2xl ${
            isDark ? "text-white" : "text-ink"
          }`}
        >
          {caption ?? spec.heading}
        </p>

        <div
          className={`mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-4 sm:grid-cols-4 ${
            isDark ? "border-white/12" : "border-ink/15"
          }`}
        >
          {spec.nodes.map((item) => (
            <div key={item.k}>
              <p
                className={`text-[0.58rem] uppercase tracking-[0.18em] ${
                  isDark ? "text-white/45" : "text-ink/50"
                }`}
              >
                {item.k}
              </p>
              <p
                className={`mt-1 text-xs font-semibold leading-snug sm:text-sm ${
                  isDark ? "text-white/90" : "text-ink"
                }`}
              >
                {item.v}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom quiet confidentiality note */}
      <div
        className={`flex items-center justify-between border-t pt-3 text-[0.6rem] uppercase tracking-[0.18em] ${
          isDark
            ? "border-white/12 text-white/40"
            : "border-ink/15 text-ink/50"
        }`}
      >
        <span>Under Client NDA</span>
        <span>Full architecture documented inside case study</span>
      </div>
    </div>
  );
};

export default ConfidentialPlaceholder;

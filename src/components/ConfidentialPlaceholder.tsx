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
        className={`flex items-center justify-between border-b pb-3 text-xs uppercase tracking-[0.14em] ${
          isDark
            ? "border-white/15 text-white/65"
            : "border-ink/15 text-ink/65"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {spec.eyebrow}
        </span>
        <span className="hidden sm:inline">Preview Restricted</span>
      </div>

      {/* Center crisp architectural spec matrix */}
      <div className="my-auto py-4">
        <p
          className={`display text-2xl sm:text-3xl ${
            isDark ? "text-white" : "text-ink"
          }`}
        >
          {caption ?? spec.heading}
        </p>

        <div
          className={`mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-4 sm:grid-cols-4 ${
            isDark ? "border-white/15" : "border-ink/15"
          }`}
        >
          {spec.nodes.map((item) => (
            <div key={item.k}>
              <p
                className={`text-xs uppercase tracking-[0.12em] ${
                  isDark ? "text-white/55" : "text-ink/55"
                }`}
              >
                {item.k}
              </p>
              <p
                className={`mt-1 text-sm font-semibold leading-snug sm:text-base ${
                  isDark ? "text-white" : "text-ink"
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
        className={`flex items-center justify-between border-t pt-3 text-xs uppercase tracking-[0.12em] ${
          isDark
            ? "border-white/15 text-white/55"
            : "border-ink/15 text-ink/55"
        }`}
      >
        <span>Under Client NDA</span>
        <span>Full architecture documented inside case study</span>
      </div>
    </div>
  );
};

export default ConfidentialPlaceholder;

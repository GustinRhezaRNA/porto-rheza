import { Lock } from "lucide-react";

type ConfidentialPlaceholderProps = {
  className?: string;
  variant?: "matrix" | "hub";
  caption?: string;
  theme?: "light" | "dark";
};

const SPECS = {
  matrix: {
    plate: "PLATE I",
    eyebrow: "Archivum Privatum · NDA Enterprise Platform",
    heading: "Modular Operations & Executive Reporting",
    nodes: [
      { k: "Backend", v: "30 NestJS Modules" },
      { k: "Schema", v: "41 Tables · 92 Migrations" },
      { k: "Access", v: "OIDC SSO · Role Inheritance" },
      { k: "Quality", v: "45 CI Spec Suites" },
    ],
  },
  hub: {
    plate: "PLATE II",
    eyebrow: "Archivum Privatum · NDA Governance Platform",
    heading: "Digital Shareholder Meeting (e-RUPS)",
    nodes: [
      { k: "Frontend", v: "React · TypeScript · Vite" },
      { k: "Backend", v: "Laravel Enterprise API" },
      { k: "Flows", v: "Attendance · Quorum · Voting" },
      { k: "Access", v: "Protected Client Build" },
    ],
  },
} as const;

// Classical Vitruvian architectural plate for NDA projects (proportion geometry + real engineering specs).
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
          ? "bg-[#181512] text-[#efece4]"
          : "bg-[#e5e0d4] text-[#171411]"
      } ${className}`}
    >
      {/* Subtle Vitruvian Proportion Geometry (Circle + Inscribed Square + Golden Diagonals) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 300"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <g
          stroke={isDark ? "#c49a52" : "#8c6626"}
          strokeOpacity={isDark ? "0.14" : "0.18"}
          fill="none"
          strokeWidth="0.9"
        >
          <circle cx="465" cy="150" r="118" />
          <circle cx="465" cy="150" r="73" strokeDasharray="3 4" />
          <rect x="372" y="57" width="186" height="186" />
          <line x1="347" y1="150" x2="583" y2="150" />
          <line x1="465" y1="32" x2="465" y2="268" />
          <line x1="372" y1="57" x2="558" y2="243" strokeOpacity="0.08" />
          <line x1="558" y1="57" x2="372" y2="243" strokeOpacity="0.08" />
        </g>
      </svg>

      {/* Top NDA inscription bar */}
      <div
        className={`relative z-10 flex items-center justify-between border-b pb-3 text-xs uppercase tracking-[0.14em] ${
          isDark
            ? "border-[#c49a52]/25 text-[#efece4]/70"
            : "border-[#171411]/15 text-[#625b50]"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Lock
            className={`h-3.5 w-3.5 ${isDark ? "text-[#c49a52]" : "text-[#8c6626]"}`}
            aria-hidden="true"
          />
          {spec.eyebrow}
        </span>
        <span
          className={`serif-classical hidden text-sm italic tracking-[0.16em] sm:inline ${
            isDark ? "text-[#c49a52]" : "text-[#8c6626]"
          }`}
        >
          {spec.plate}
        </span>
      </div>

      {/* Center classical plate title + spec matrix */}
      <div className="relative z-10 my-auto py-4">
        <p
          className={`display text-2xl sm:text-3xl ${
            isDark ? "text-[#efece4]" : "text-[#171411]"
          }`}
        >
          {caption ?? spec.heading}
        </p>

        <div
          className={`mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-4 sm:grid-cols-4 ${
            isDark ? "border-[#c49a52]/20" : "border-[#171411]/15"
          }`}
        >
          {spec.nodes.map((item) => (
            <div key={item.k}>
              <p
                className={`text-xs uppercase tracking-[0.12em] ${
                  isDark ? "text-[#c49a52]/80" : "text-[#625b50]"
                }`}
              >
                {item.k}
              </p>
              <p
                className={`mt-1 text-sm font-semibold leading-snug sm:text-base ${
                  isDark ? "text-[#efece4]" : "text-[#171411]"
                }`}
              >
                {item.v}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom confidentiality plate footer */}
      <div
        className={`relative z-10 flex items-center justify-between border-t pt-3 text-xs uppercase tracking-[0.12em] ${
          isDark
            ? "border-[#c49a52]/20 text-[#efece4]/60"
            : "border-[#171411]/15 text-[#625b50]"
        }`}
      >
        <span>Under Client NDA</span>
        <span>Full architecture documented inside case study</span>
      </div>
    </div>
  );
};

export default ConfidentialPlaceholder;

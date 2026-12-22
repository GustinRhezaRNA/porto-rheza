import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, ArrowUpRight, Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  initSfxFromStorage,
  playSfx,
  setSfxEnabled,
  subscribeSfx,
} from "@/lib/sfx";

const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Scope", href: "/#service" },
  { label: "Work", href: "/#work" },
  { label: "Journey", href: "/#journey" },
  { label: "Contact", href: "/#contact" },
];

const drawerList = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};
const drawerItem = {
  hidden: { x: 24, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const },
  },
};

// Fixed architectural top bar with crisp frosted surface (zero overlap clutter).
// Automatically switches from warm light (#e7e6e1/92) to matte dark (#141411/92)
// when scrolling into the dark footer section.
const TopBar = () => {
  const [sfxOn, setSfxOn] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSfxOn(initSfxFromStorage());
    return subscribeSfx(setSfxOn);
  }, []);

  useEffect(() => {
    const checkFooter = () => {
      const footer = document.getElementById("contact");
      if (!footer) {
        setOverDark(false);
        return;
      }
      const rect = footer.getBoundingClientRect();
      setOverDark(rect.top <= 56 && rect.bottom >= 0);
    };
    checkFooter();
    window.addEventListener("scroll", checkFooter, { passive: true });
    window.addEventListener("resize", checkFooter, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkFooter);
      window.removeEventListener("resize", checkFooter);
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.documentElement.style.overflowY;
    document.documentElement.style.overflowY = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflowY = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const toggleSfx = () => {
    setSfxEnabled(!sfxOn);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[9995] flex h-14 items-center justify-between border-b px-6 text-[0.68rem] uppercase tracking-[0.2em] backdrop-blur-md transition-colors duration-300 sm:px-12 ${
          overDark
            ? "border-white/12 bg-[#141411]/90 text-[#e7e6e1]"
            : "border-line bg-[#e7e6e1]/90 text-ink"
        }`}
      >
        {/* Left: Brand mark */}
        <Link
          to="/#home"
          data-cursor="link"
          onMouseEnter={() => playSfx("hover")}
          onClick={() => playSfx("click")}
          className="inline-flex items-center gap-2.5 whitespace-nowrap font-semibold"
        >
          <span className="inline-flex flex-col gap-[2.5px]" aria-hidden="true">
            <span
              className={`h-[2px] w-4 transition-colors ${
                overDark ? "bg-[#e7e6e1]" : "bg-ink"
              }`}
            />
            <span
              className={`h-[2px] w-2.5 transition-colors ${
                overDark ? "bg-[#e7e6e1]" : "bg-ink"
              }`}
            />
          </span>
          <span>Gustin Rheza</span>
          <span className="text-[#2451e6]" aria-hidden="true">
            ✦
          </span>
        </Link>

        {/* Center: inline navigation links (desktop only, crisp non-overlapping spacing) */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navLinks.slice(0, 5).map((link) => (
            <Link
              key={link.label}
              to={link.href}
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => playSfx("click")}
              className={`transition-opacity ${
                overDark
                  ? "text-[#e7e6e1]/70 hover:text-[#e7e6e1]"
                  : "text-ink/65 hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Availability dot + CTA + Sound toggle + Mobile menu trigger */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <span
            className={`hidden items-center gap-2 text-[0.64rem] xl:inline-flex ${
              overDark ? "text-[#e7e6e1]/70" : "text-ink/65"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#2451e6]" />
            Available
          </span>

          <Link
            to="/#contact"
            data-cursor="link"
            onMouseEnter={() => playSfx("hover")}
            onClick={() => playSfx("click")}
            className={`hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition-colors sm:inline-flex ${
              overDark
                ? "bg-[#e7e6e1] text-[#141411] hover:bg-white"
                : "bg-ink text-bg hover:bg-ink/85"
            }`}
          >
            Let&apos;s Talk
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={toggleSfx}
            aria-pressed={sfxOn}
            aria-label={sfxOn ? "Mute sound effects" : "Enable sound effects"}
            title={sfxOn ? "Mute sound effects" : "Enable sound effects"}
            data-cursor="link"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              overDark
                ? "border-white/25 text-[#e7e6e1] hover:border-white/60"
                : "border-line text-ink hover:border-ink/50"
            }`}
          >
            {sfxOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-75" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playSfx("click");
              setMenuOpen(true);
            }}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border lg:hidden ${
              overDark
                ? "border-white/25 text-[#e7e6e1]"
                : "border-line text-ink"
            }`}
          >
            <Menu className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Mobile / Tablet full-screen drawer */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[9999] flex flex-col bg-[#141411] text-[#e7e6e1] lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
              <span className="eyebrow text-[#e7e6e1]/55">Menu</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-[#e7e6e1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <m.ul
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={drawerList}
              className="flex flex-1 flex-col justify-center px-6"
            >
              {navLinks.map((link) => (
                <m.li key={link.label} variants={drawerItem}>
                  <Link
                    to={link.href}
                    onClick={() => {
                      playSfx("click");
                      setMenuOpen(false);
                    }}
                    className="group flex items-center justify-between border-b border-white/15 py-4 text-2xl font-medium uppercase tracking-[0.08em]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-5 w-5 text-[#e7e6e1]/45" />
                  </Link>
                </m.li>
              ))}
            </m.ul>

            <div className="px-6 pb-10">
              <Link
                to="/#contact"
                onClick={() => {
                  playSfx("click");
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#e7e6e1] px-6 py-4 text-sm font-medium uppercase tracking-[0.18em] text-[#141411]"
              >
                Let&apos;s Talk
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default TopBar;

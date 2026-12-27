import { AnimatePresence, m } from "framer-motion";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { scrollToHashId } from "@/lib/scroll";
import {
  initSfxFromStorage,
  playSfx,
  setSfxEnabled,
  subscribeSfx,
} from "@/lib/sfx";

const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Scope", href: "/#service" },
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

// Fixed architectural top bar with clean opaque/frosted surface (zero text collision).
// Automatically mirrors dark/light sections via `[data-dark-surface="true"]`.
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
    const checkSurface = () => {
      const darkEls = document.querySelectorAll<HTMLElement>(
        '[data-dark-surface="true"]',
      );
      let isDark = false;
      darkEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 56 && rect.bottom >= 10) {
          isDark = true;
        }
      });
      setOverDark(isDark);
    };
    checkSurface();
    window.addEventListener("scroll", checkSurface, { passive: true });
    window.addEventListener("resize", checkSurface, { passive: true });
    const mo = new MutationObserver(checkSurface);
    mo.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-dark-surface"],
    });
    return () => {
      window.removeEventListener("scroll", checkSurface);
      window.removeEventListener("resize", checkSurface);
      mo.disconnect();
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

  const handleHashClick = (href: string, closeDrawer = false) => {
    playSfx("click");
    if (closeDrawer) setMenuOpen(false);
    if (pathname === "/" && href.startsWith("/#")) {
      const id = href.slice(2);
      // Re-scroll even when clicking the already-active hash link
      window.setTimeout(() => scrollToHashId(id), closeDrawer ? 60 : 0);
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10005] focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-bg"
      >
        Skip to main content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-[9995] flex h-14 items-center justify-between border-b px-6 text-xs tracking-[0.04em] backdrop-blur-md transition-colors duration-300 sm:px-10 ${
          overDark
            ? "border-[#c49a52]/20 bg-[#12100e]/95 text-[#efece4]"
            : "border-line bg-[#efece4]/95 text-ink"
        }`}
      >
        {/* Left: Minimal architectural bar-mark */}
        <Link
          to="/#home"
          data-cursor="link"
          onMouseEnter={() => playSfx("hover")}
          onClick={() => handleHashClick("/#home")}
          className="inline-flex items-center gap-2.5 whitespace-nowrap font-semibold"
        >
          <span className="inline-flex flex-col gap-[2.5px]" aria-hidden="true">
            <span
              className={`h-[2px] w-4 transition-colors ${
                overDark ? "bg-[#c49a52]" : "bg-ink"
              }`}
            />
            <span
              className={`h-[2px] w-2.5 transition-colors ${
                overDark ? "bg-[#efece4]" : "bg-[#8c6626]"
              }`}
            />
          </span>
          <span>Gustin Rheza</span>
        </Link>

        {/* Center: Clean inline navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navLinks.slice(0, 5).map((link) => (
            <Link
              key={link.label}
              to={link.href}
              data-cursor="link"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => handleHashClick(link.href)}
              className={`font-medium transition-colors ${
                overDark
                  ? "text-white/65 hover:text-white"
                  : "text-ink/65 hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Primary action + Sound toggle + Mobile menu */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <Link
            to="/#contact"
            data-cursor="link"
            onMouseEnter={() => playSfx("hover")}
            onClick={() => handleHashClick("/#contact")}
            className={`hidden items-center rounded-sm px-3.5 py-1.5 text-xs font-semibold transition-colors sm:inline-flex ${
              overDark
                ? "bg-[#c49a52] text-[#12100e] hover:bg-[#d6af68]"
                : "bg-ink text-bg hover:bg-ink/85"
            }`}
          >
            Let&apos;s Talk
          </Link>

          <button
            type="button"
            onClick={toggleSfx}
            aria-pressed={sfxOn}
            aria-label={sfxOn ? "Mute sound effects" : "Enable sound effects"}
            title={sfxOn ? "Mute sound effects" : "Enable sound effects"}
            data-cursor="link"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-sm border transition-colors sm:h-8 sm:w-8 ${
              overDark
                ? "border-white/20 text-white hover:border-white/55"
                : "border-line text-ink hover:border-ink/45"
            }`}
          >
            {sfxOn ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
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
            className={`inline-flex h-10 w-10 items-center justify-center rounded-sm border lg:hidden ${
              overDark
                ? "border-white/20 text-white"
                : "border-line text-ink"
            }`}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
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
            className="fixed inset-0 z-[9999] flex flex-col bg-[#12100e] text-[#efece4] lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
              <span className="eyebrow text-white/55">Menu</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-sm border border-white/25 text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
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
                    onClick={() => handleHashClick(link.href, true)}
                    className="flex items-center justify-between border-b border-white/15 py-4 text-2xl font-medium"
                  >
                    {link.label}
                  </Link>
                </m.li>
              ))}
            </m.ul>

            <div className="px-6 pb-10">
              <Link
                to="/#contact"
                onClick={() => handleHashClick("/#contact", true)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-sm bg-[#c49a52] px-6 py-3.5 text-sm font-semibold text-[#12100e]"
              >
                Let&apos;s Talk
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default TopBar;

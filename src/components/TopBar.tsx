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

// Fixed mix-blend-difference top bar inspired by baseline.agency.
// Automatically inverts between dark ink on warm light sections (#e7e6e1)
// and crisp light text over the dark matte charcoal footer (#141411).
const TopBar = () => {
  const [sfxOn, setSfxOn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSfxOn(initSfxFromStorage());
    return subscribeSfx(setSfxOn);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
        className={`fixed inset-x-0 top-0 z-[9995] flex items-center justify-between px-6 py-4 text-[0.68rem] uppercase tracking-[0.2em] text-white mix-blend-difference transition-opacity duration-300 sm:px-12 ${
          scrolled ? "opacity-100" : "opacity-95"
        }`}
      >
        {/* Left: Brand mark */}
        <Link
          to="/#home"
          data-cursor="link"
          onMouseEnter={() => playSfx("hover")}
          onClick={() => playSfx("click")}
          className="inline-flex items-center gap-2 whitespace-nowrap font-semibold"
        >
          <span className="inline-flex flex-col gap-[2px]" aria-hidden="true">
            <span className="h-[2px] w-4 bg-white" />
            <span className="h-[2px] w-2.5 bg-white" />
          </span>
          <span>Gustin Rheza</span>
          <span aria-hidden="true">✦</span>
        </Link>

        {/* Center: descriptor / inline nav on desktop */}
        <div className="hidden items-center gap-8 lg:flex">
          <span className="whitespace-nowrap opacity-70">
            (Software Engineer · Indonesia)
          </span>
          {pathname === "/" && (
            <nav aria-label="Primary" className="flex items-center gap-5">
              {navLinks.slice(0, 5).map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  data-cursor="link"
                  onMouseEnter={() => playSfx("hover")}
                  onClick={() => playSfx("click")}
                  className="opacity-75 transition-opacity hover:opacity-100"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* Right: Availability + CTA + Sound toggle + Mobile menu trigger */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <span className="hidden items-center gap-2 opacity-80 xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            Available for work
          </span>

          <Link
            to="/#contact"
            data-cursor="link"
            onMouseEnter={() => playSfx("hover")}
            onClick={() => playSfx("click")}
            className="hidden items-center gap-1 font-semibold opacity-90 transition-opacity hover:opacity-100 sm:inline-flex"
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 transition-opacity hover:opacity-100"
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 lg:hidden"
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

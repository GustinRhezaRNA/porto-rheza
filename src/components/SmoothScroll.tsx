import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getActiveLenis, scrollMotion, setActiveLenis } from "@/lib/scroll";

const SmoothScroll = () => {
  const { hash, pathname } = useLocation();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reduceMq.matches) {
      const onNativeScroll = () => {
        const max = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        scrollMotion.y = window.scrollY;
        scrollMotion.progress = Math.min(1, Math.max(0, window.scrollY / max));
        scrollMotion.velocity = 0;
      };
      onNativeScroll();
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    setActiveLenis(lenis);

    lenis.on("scroll", (e) => {
      scrollMotion.velocity = e.velocity;
      scrollMotion.progress = e.progress;
      scrollMotion.y = e.scroll;
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      setActiveLenis(null);
    };
  }, []);

  // Refresh ScrollTrigger and scroll smoothly to hash anchors after navigation.
  useEffect(() => {
    const lenis = getActiveLenis();
    if (hash) {
      const id = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { duration: 1.0, offset: -12 });
          } else {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }
        ScrollTrigger.refresh();
      }, prevPathRef.current !== pathname ? 140 : 10);
      prevPathRef.current = pathname;
      return () => window.clearTimeout(timer);
    }

    if (prevPathRef.current !== pathname) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      }
      const timer = window.setTimeout(() => ScrollTrigger.refresh(), 90);
      prevPathRef.current = pathname;
      return () => window.clearTimeout(timer);
    }
  }, [hash, pathname]);

  return null;
};

export default SmoothScroll;

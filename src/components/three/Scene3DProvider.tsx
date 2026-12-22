import {
  Suspense,
  lazy,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { isWebGLSupported, markScene3DReady, prefersReducedMotion } from "@/lib/webgl";
import { Scene3DContext } from "./scene3dContext";

const Scene3DCanvas = lazy(() => import("./Scene3DCanvas"));

// Hosts the single persistent WebGL <Canvas> for desktop viewports (>= 1024px).
// Strictly client-only + lazy-loaded so React Router prerendering in Node never
// touches WebGL APIs, and mobile / tablet / non-WebGL / reduced-motion visitors
// pay zero JS download or main-thread parse cost for Three.js/R3F/Drei.
const Scene3DProvider = ({ children }: { children: ReactNode }) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const supported = isWebGLSupported();
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 1024px)");

    const evaluate = () => {
      const shouldEnable = supported && desktopMq.matches && !reduceMq.matches;
      setActive(shouldEnable);
      if (!shouldEnable) {
        markScene3DReady();
      }
    };

    evaluate();
    reduceMq.addEventListener("change", evaluate);
    desktopMq.addEventListener("change", evaluate);
    return () => {
      reduceMq.removeEventListener("change", evaluate);
      desktopMq.removeEventListener("change", evaluate);
    };
  }, []);

  // Extra safety if module is evaluated in browser before effect runs.
  useEffect(() => {
    if (prefersReducedMotion()) {
      markScene3DReady();
    }
  }, []);

  return (
    <Scene3DContext.Provider value={active}>
      {children}
      {active && (
        <Suspense fallback={null}>
          <Scene3DCanvas onContextLost={() => setActive(false)} />
        </Suspense>
      )}
    </Scene3DContext.Provider>
  );
};

export default Scene3DProvider;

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

// Hosts the single persistent WebGL <Canvas> for the entire app.
// Strictly client-only + lazy-loaded so React Router prerendering in Node
// never touches WebGL APIs and non-WebGL / reduced-motion visitors pay zero cost.
const Scene3DProvider = ({ children }: { children: ReactNode }) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const supported = isWebGLSupported();
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      const shouldEnable = supported && !reduceMq.matches;
      setActive(shouldEnable);
      if (!shouldEnable) {
        markScene3DReady();
      }
    };

    evaluate();
    reduceMq.addEventListener("change", evaluate);
    return () => reduceMq.removeEventListener("change", evaluate);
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

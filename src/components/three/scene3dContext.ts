import { createContext, useContext } from "react";

export const Scene3DContext = createContext<boolean>(false);

export function useScene3DEnabled(): boolean {
  return useContext(Scene3DContext);
}

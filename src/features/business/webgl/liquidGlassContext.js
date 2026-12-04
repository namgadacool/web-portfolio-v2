import { createContext, useContext } from 'react';

export const LiquidGlassContext = createContext(null);

export function useLiquidGlassEngine() {
  return useContext(LiquidGlassContext);
}

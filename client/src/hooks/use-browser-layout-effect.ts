import { useEffect, useLayoutEffect } from "react";

/**
 * useLayoutEffect in the browser, where it runs before paint; useEffect during the prerender, where neither runs and
 * useLayoutEffect would only print a warning.
 */
export const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

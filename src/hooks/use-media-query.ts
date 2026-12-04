"use client";

import { useEffect, useState } from "react";

/** Whether a media query matches (false on the server and the first render). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** Phones (below 768px), where menus open as bottom sheets. */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 767px)");
}

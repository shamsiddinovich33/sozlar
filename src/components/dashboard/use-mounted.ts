"use client";

import { useEffect, useState } from "react";

/** False on the server and the first client render, then true: lets bars grow from 0. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return mounted;
}

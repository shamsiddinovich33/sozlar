"use client";

import { useRef, type KeyboardEvent } from "react";

/**
 * Arrow-key behaviour of a radio group: ←/↑ and →/↓ move to the previous/next option and
 * select it (like native radios), Home/End jump to the ends. Returns the keydown handler and
 * a ref setter for each option.
 */
export function useRadioKeys<T>(values: readonly T[], value: T, onChange: (value: T) => void) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  function onKeyDown(e: KeyboardEvent) {
    const index = values.indexOf(value);
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (index + 1) % values.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft")
      next = (index - 1 + values.length) % values.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = values.length - 1;
    if (next === null) return;
    e.preventDefault();
    onChange(values[next]!);
    refs.current[next]?.focus();
  }
  const setRef = (i: number) => (el: HTMLElement | null) => {
    refs.current[i] = el;
  };
  return { onKeyDown, setRef };
}

"use client";

import { motion, useReducedMotion } from "framer-motion";

const MAX_CHIPS = 5;

/** Up to five upcoming words and a "+N" chip for the rest; they slide in one after another. */
export function WordChips({ words, label }: { words: readonly string[]; label: string }) {
  const reduceMotion = useReducedMotion();
  const shown = words.slice(0, MAX_CHIPS);
  const rest = words.length - shown.length;
  const chips = rest > 0 ? [...shown, `+${rest}`] : shown;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {chips.map((word, i) => (
        <motion.li
          key={`${word}-${i}`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.25 + i * 0.05, ease: "easeOut" }}
          className={
            i === shown.length
              ? "rounded-full border border-white/10 px-2.5 py-1 text-xs font-semibold text-lingrow-text"
              : "max-w-[12rem] truncate rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white"
          }
        >
          {word}
        </motion.li>
      ))}
    </ul>
  );
}

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";

import { useMessage } from "@/i18n/use-message";
import { cn } from "@/lib/utils";

/**
 * Small alert at the top of an auth card: a server error (a message key) or a success note.
 */
export function AuthAlert({
  message,
  tone = "error",
}: {
  message: string | null | undefined;
  tone?: "error" | "success";
}) {
  const text = useMessage();
  const reduceMotion = useReducedMotion();
  const Icon = tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          key={message}
          role={tone === "error" ? "alert" : "status"}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={cn(
            "flex items-start gap-2 rounded-[10px] border px-3 py-2.5 text-sm",
            tone === "error"
              ? "border-red-400/40 bg-red-400/10 text-red-300"
              : "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
          )}
        >
          <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{tone === "error" ? text(message) : message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

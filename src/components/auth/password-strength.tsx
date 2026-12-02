import { cn } from "@/lib/utils";

const SEGMENT_COLORS = ["bg-red-400", "bg-lingrow-primary", "bg-lime-400", "bg-emerald-400"];

/**
 * 0–4 for the strength bar. Below the 8-character minimum it is never more than 1; longer
 * passwords earn points for length and for mixing letters, digits and symbols.
 */
export function passwordStrength(password: string): number {
  if (!password) return 0;
  if (password.length < 8) return 1;
  let score = 2;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (kinds >= 2) score++;
  if (password.length >= 12 && kinds >= 3) score++;
  return Math.min(score, 4);
}

/** Slim, purely visual strength bar under the sign-up password. */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordStrength(password);
  return (
    <div aria-hidden className="grid grid-cols-4 gap-1.5">
      {SEGMENT_COLORS.map((_, i) => (
        <span key={i} className="h-1 overflow-hidden rounded-full bg-white/10">
          <span
            className={cn(
              "block h-full origin-left rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none",
              SEGMENT_COLORS[score - 1] ?? "bg-transparent",
              i < score ? "scale-x-100" : "scale-x-0",
            )}
          />
        </span>
      ))}
    </div>
  );
}

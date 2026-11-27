"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { SeparatorField } from "@/components/import-dialog/separator-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DEFAULT_IMPORT_OPTIONS,
  parseImport,
  looksLikeHeader,
  validateImportOptions,
  type CardSeparator,
  type ImportOptions,
  type TermSeparator,
} from "@/lib/import-parser";
import { LIMITS } from "@/lib/limits";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useMessage } from "@/i18n/use-message";

const PREVIEW_LIMIT = 200;

const TERM_SEPARATORS: TermSeparator[] = ["tab", "comma", "custom"];
const CARD_SEPARATORS: CardSeparator[] = ["newline", "semicolon", "custom"];

type ImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Persists the import; resolves to true on success. */
  onImport: (text: string, options: ImportOptions) => Promise<boolean>;
};

export function ImportDialog({ open, onOpenChange, onImport }: ImportDialogProps) {
  const t = useTranslations("import");
  const message = useMessage();
  const termOptions = TERM_SEPARATORS.map((value) => ({ value, label: t(value) }));
  const cardOptions = CARD_SEPARATORS.map((value) => ({ value, label: t(value) }));
  const [text, setText] = useState("");
  const [options, setOptions] = useState<ImportOptions>(DEFAULT_IMPORT_OPTIONS);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const deferredText = useDeferredValue(text);
  const optionsError = validateImportOptions(options);
  // The header checkbox follows auto-detection until the user changes it.
  const [headerTouched, setHeaderTouched] = useState(false);
  const detectedHeader = useMemo(
    () => looksLikeHeader(deferredText, options),
    [deferredText, options],
  );
  const effectiveOptions = useMemo<ImportOptions>(
    () => ({
      ...options,
      skipHeader: headerTouched ? options.skipHeader === true : detectedHeader,
    }),
    [options, headerTouched, detectedHeader],
  );
  const result = useMemo(
    () => parseImport(deferredText, effectiveOptions),
    [deferredText, effectiveOptions],
  );
  const validCount = result.cards.length;

  function reset() {
    setText("");
    setOptions(DEFAULT_IMPORT_OPTIONS);
    setHeaderTouched(false);
  }

  async function handleFile(file: File) {
    if (file.size > LIMITS.importFileBytes) {
      toast.error(t("fileTooLarge"));
      return;
    }
    const content = await file.text();
    const isTsv = /\.tsv$/i.test(file.name) || (!content.includes(",") && content.includes("\t"));
    setText(content);
    setHeaderTouched(false);
    setOptions({ termSeparator: isTsv ? "tab" : "comma", cardSeparator: "newline" });
  }

  async function handleImport() {
    if (validCount === 0 || optionsError) return;
    setSubmitting(true);
    const ok = await onImport(text, effectiveOptions);
    setSubmitting(false);
    if (ok) {
      reset();
      onOpenChange(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 overflow-y-auto pr-1">
          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="import-text" className="text-sm font-semibold">
                {t("text")}
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp aria-hidden />
                {t("uploadCsv")}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,text/csv,text/plain"
                className="hidden"
                aria-hidden
                tabIndex={-1}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                  e.target.value = "";
                }}
              />
            </div>
            <Textarea
              id="import-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={LIMITS.importTextMax}
              placeholder={t("placeholder")}
              className="field-sizing-fixed h-44 resize-y font-mono"
              spellCheck={false}
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="import-skip-header"
              checked={effectiveOptions.skipHeader === true}
              onCheckedChange={(checked) => {
                setHeaderTouched(true);
                setOptions((o) => ({ ...o, skipHeader: checked === true }));
              }}
            />
            <Label htmlFor="import-skip-header" className="cursor-pointer font-normal">
              {t("skipHeader")}
            </Label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <SeparatorField
              legend={t("betweenTermDefinition")}
              value={options.termSeparator}
              options={termOptions}
              onValueChange={(termSeparator) => setOptions((o) => ({ ...o, termSeparator }))}
              custom={options.customTermSeparator ?? ""}
              onCustomChange={(customTermSeparator) =>
                setOptions((o) => ({ ...o, customTermSeparator }))
              }
            />
            <SeparatorField
              legend={t("betweenCards")}
              value={options.cardSeparator}
              options={cardOptions}
              onValueChange={(cardSeparator) => setOptions((o) => ({ ...o, cardSeparator }))}
              custom={options.customCardSeparator ?? ""}
              onCustomChange={(customCardSeparator) =>
                setOptions((o) => ({ ...o, customCardSeparator }))
              }
            />
          </div>

          <section aria-labelledby="import-preview-title" className="grid gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 id="import-preview-title" className="text-sm font-semibold">
                {t("preview")}
              </h3>
              <p role="status" className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {t("cardsCount", { count: validCount })}
                </span>
                {result.invalidCount > 0 && (
                  <span className="text-error-text">
                    {" "}
                    {t("invalidRows", { count: result.invalidCount })}
                  </span>
                )}
              </p>
            </div>
            {optionsError ? (
              <p className="text-sm text-error-text">{message(optionsError)}</p>
            ) : result.rows.length === 0 ? (
              <p className="rounded-lg bg-secondary px-3 py-6 text-center text-sm text-muted-foreground">
                {t("emptyPreview")}
              </p>
            ) : (
              <ol className="grid max-h-64 gap-1.5 overflow-y-auto rounded-lg bg-secondary p-2">
                {result.rows.slice(0, PREVIEW_LIMIT).map((row) => (
                  <li
                    key={row.row}
                    className={cn(
                      "grid grid-cols-[2.5rem_1fr_1fr] gap-3 rounded-md bg-card px-3 py-2 text-sm",
                      row.error && "ring-2 ring-error/70",
                    )}
                  >
                    <span className="text-muted-foreground tabular-nums">{row.row}</span>
                    <span className="break-words">{row.term || "—"}</span>
                    <span className="break-words">
                      {row.definition || "—"}
                      {row.error && (
                        <span className="block text-xs font-semibold text-error-text">
                          {message(row.error)}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
                {result.rows.length > PREVIEW_LIMIT && (
                  <li className="px-3 py-1 text-xs text-muted-foreground">
                    {t("moreRows", { count: result.rows.length - PREVIEW_LIMIT })}
                  </li>
                )}
              </ol>
            )}
          </section>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="cta"
            onClick={() => void handleImport()}
            disabled={submitting || validCount === 0 || !!optionsError}
          >
            {submitting && <Loader2 className="animate-spin" aria-hidden />}
            {validCount > 0 ? t("submitCount", { count: validCount }) : t("submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ClipboardPaste, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Visibility } from "@prisma/client";

import { createSet, importCards, saveSet, updateVisibility } from "@/app/(app)/sets/actions";
import { ImportDialog } from "@/components/import-dialog/import-dialog";
import { CardRow } from "@/components/set-editor/card-row";
import { PrivacyDialog, VISIBILITY_OPTIONS } from "@/components/set-editor/privacy-dialog";
import { SaveIndicator } from "@/components/set-editor/save-indicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAutosave } from "@/hooks/use-autosave";
import type { ImportOptions } from "@/lib/import-parser";
import { LIMITS } from "@/lib/limits";
import {
  applyDiff,
  diffCards,
  findDuplicateTerms,
  isCardBlank,
  isCardComplete,
  isDiffEmpty,
  toSavedCards,
  type EditorCard,
  type SavedCard,
} from "@/lib/set-sync";
import type { VisibilityInput } from "@/lib/validators/set";
import type { ActionResult } from "@/types/actions";
import { useTranslations } from "next-intl";
import { LanguageSelect } from "@/components/set-editor/language-select";
import type { SetLanguage } from "@/lib/set-languages";

export type SetEditorInitial = {
  setId: string | null;
  title: string;
  description: string;
  visibility: Visibility;
  hasPassword: boolean;
  allowCopy: boolean;
  discoverable: boolean;
  termLang: SetLanguage;
  definitionLang: SetLanguage;
  cards: SavedCard[];
};

type Details = {
  title: string;
  description: string;
  termLang: SetLanguage;
  definitionLang: SetLanguage;
};

const NEW_SET_ROWS = 2;

function newCard(): EditorCard {
  return { id: crypto.randomUUID(), term: "", definition: "" };
}

function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

export function SetEditor({ initial }: { initial: SetEditorInitial }) {
  const t = useTranslations("editor");
  const router = useRouter();
  const dndId = useId();

  const [setId, setSetId] = useState(initial.setId);
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [termLang, setTermLang] = useState(initial.termLang);
  const [definitionLang, setDefinitionLang] = useState(initial.definitionLang);
  const [cards, setCards] = useState<EditorCard[]>(() =>
    initial.cards.length > 0
      ? initial.cards.map(({ id, term, definition }) => ({ id, term, definition }))
      : Array.from({ length: NEW_SET_ROWS }, newCard),
  );
  const [visibility, setVisibility] = useState(initial.visibility);
  const [hasPassword, setHasPassword] = useState(initial.hasPassword);
  const [allowCopy, setAllowCopy] = useState(initial.allowCopy);
  const [discoverable, setDiscoverable] = useState(initial.discoverable);
  const [importOpen, setImportOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);

  // Latest editor state for the autosave callback, plus the last state known to be on the server.
  const stateRef = useRef({ title, description, termLang, definitionLang, cards });
  stateRef.current = { title, description, termLang, definitionLang, cards };
  const setIdRef = useRef(initial.setId);
  const savedCardsRef = useRef<SavedCard[]>(initial.cards);
  const savedDetailsRef = useRef<Details>({
    title: initial.title,
    description: initial.description,
    termLang: initial.termLang,
    definitionLang: initial.definitionLang,
  });
  const listRef = useRef<HTMLOListElement>(null);
  const focusCardIdRef = useRef<string | null>(null);

  const createMutation = useMutation({
    mutationFn: async (input: Parameters<typeof createSet>[0]) => unwrap(await createSet(input)),
  });
  const saveMutation = useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Parameters<typeof saveSet>[1] }) =>
      unwrap(await saveSet(id, input)),
  });

  /** Sends pending changes. With `force`, creates the set even when nothing was entered yet. */
  const persist = useCallback(
    async (force: boolean) => {
      const { title: t, description: d, cards: current, ...langs } = stateRef.current;
      const next = toSavedCards(current);
      const incompleteIds = new Set(current.filter((c) => !isCardComplete(c)).map((c) => c.id));
      const diff = diffCards(savedCardsRef.current, next, incompleteIds);
      const details: Details = { title: t, description: d, ...langs };
      const detailsChanged =
        details.title !== savedDetailsRef.current.title ||
        details.description !== savedDetailsRef.current.description ||
        details.termLang !== savedDetailsRef.current.termLang ||
        details.definitionLang !== savedDetailsRef.current.definitionLang;

      const id = setIdRef.current;
      if (!id) {
        const hasContent = !isDiffEmpty(diff) || t.trim() !== "" || d.trim() !== "";
        if (!hasContent && !force) return;
        const created = await createMutation.mutateAsync({
          ...details,
          create: diff.create,
          update: [],
          deleteIds: [],
        });
        setIdRef.current = created.id;
        setSetId(created.id);
        window.history.replaceState(null, "", `/sets/${created.id}/edit`);
      } else {
        if (isDiffEmpty(diff) && !detailsChanged) return;
        await saveMutation.mutateAsync({ id, input: { ...details, ...diff } });
      }
      savedCardsRef.current = applyDiff(savedCardsRef.current, diff);
      savedDetailsRef.current = details;
    },
    [createMutation, saveMutation],
  );

  const save = useCallback(async () => {
    try {
      await persist(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("notSaved"));
      throw error;
    }
  }, [persist, t]);

  const autosave = useAutosave(save);
  const { schedule, flush, hasPendingChanges } = autosave;

  /** Makes sure the set exists on the server (and everything is saved); returns its id. */
  const ensureSet = useCallback(async (): Promise<string | null> => {
    await flush();
    if (!setIdRef.current) {
      try {
        await persist(true);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t("notSaved"));
      }
    }
    return setIdRef.current;
  }, [flush, persist, t]);

  // Warn before leaving with unsaved or incomplete cards.
  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      const hasIncomplete = stateRef.current.cards.some(
        (c) => !isCardComplete(c) && !isCardBlank(c),
      );
      if (hasPendingChanges() || hasIncomplete) event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasPendingChanges]);

  // Opened from Learn's 🚩 button (#card-<id>): scroll to that card and focus its term.
  useEffect(() => {
    const id = window.location.hash.match(/^#card-(.+)$/)?.[1];
    if (!id) return;
    const row = document.getElementById(`card-${id}`);
    row?.scrollIntoView({ block: "center" });
    row?.querySelector<HTMLTextAreaElement>('[data-field="term"]')?.focus({ preventScroll: true });
  }, []);

  // Focus the term field of a newly added card.
  useEffect(() => {
    const id = focusCardIdRef.current;
    if (!id) return;
    focusCardIdRef.current = null;
    const index = cards.findIndex((c) => c.id === id);
    const field =
      listRef.current?.querySelectorAll<HTMLTextAreaElement>('[data-field="term"]')[index];
    field?.focus();
  }, [cards]);

  const updateCards = useCallback(
    (updater: (prev: EditorCard[]) => EditorCard[]) => {
      setCards(updater);
      schedule();
    },
    [schedule],
  );

  const handleCardChange = useCallback(
    (id: string, field: "term" | "definition", value: string) =>
      updateCards((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))),
    [updateCards],
  );

  const handleDelete = useCallback(
    (id: string) => updateCards((prev) => prev.filter((c) => c.id !== id)),
    [updateCards],
  );

  function handleAdd() {
    if (cards.length >= LIMITS.cardsPerSet) {
      toast.error(t("tooManyCards", { max: LIMITS.cardsPerSet }));
      return;
    }
    const card = newCard();
    focusCardIdRef.current = card.id;
    setCards((prev) => [...prev, card]);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    updateCards((prev) => {
      const from = prev.findIndex((c) => c.id === active.id);
      const to = prev.findIndex((c) => c.id === over.id);
      return from < 0 || to < 0 ? prev : arrayMove(prev, from, to);
    });
  }

  async function handleImport(text: string, options: ImportOptions): Promise<boolean> {
    const id = await ensureSet();
    if (!id) return false;
    const result = await importCards(id, { text, options });
    if (!result.ok) {
      toast.error(result.error);
      return false;
    }
    const imported = result.data.cards;
    savedCardsRef.current = [...savedCardsRef.current, ...imported];
    setCards((prev) => [
      ...prev.filter((c) => !isCardBlank(c)),
      ...imported.map(({ id: cardId, term, definition }) => ({ id: cardId, term, definition })),
    ]);
    // Positions are renumbered on the next save.
    schedule();
    toast.success(
      result.data.skipped > 0
        ? t("importedSkipped", { count: imported.length, skipped: result.data.skipped })
        : t("imported", { count: imported.length }),
    );
    return true;
  }

  async function handleVisibilitySave(input: VisibilityInput): Promise<string | null> {
    const id = await ensureSet();
    if (!id) return t("notSaved");
    const result = await updateVisibility(id, input);
    if (!result.ok) return result.error;
    setVisibility(result.data.visibility);
    setHasPassword(result.data.hasPassword);
    setAllowCopy(result.data.allowCopy);
    setDiscoverable(result.data.discoverable);
    toast.success(t("visibilitySaved"));
    return null;
  }

  async function handleFinish() {
    setFinishing(true);
    await flush();
    setFinishing(false);
    if (hasPendingChanges()) {
      toast.error(t("changesNotSaved"));
      return;
    }
    router.push(setIdRef.current ? `/sets/${setIdRef.current}` : "/library");
  }

  const announcements = useMemo<Announcements>(() => {
    const position = (id: string | number) =>
      stateRef.current.cards.findIndex((c) => c.id === id) + 1;
    return {
      onDragStart: ({ active }) => t("dndStart", { position: position(active.id) }),
      onDragOver: ({ over }) =>
        over ? t("dndOver", { position: position(over.id) }) : t("dndOutside"),
      onDragEnd: ({ over }) =>
        over ? t("dndEnd", { position: position(over.id) }) : t("dndReturned"),
      onDragCancel: () => t("dndCancel"),
    };
  }, [t]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const duplicates = useMemo(() => findDuplicateTerms(cards), [cards]);
  const completeCount = useMemo(() => cards.filter(isCardComplete).length, [cards]);
  const visibilityOption = VISIBILITY_OPTIONS.find((o) => o.value === visibility);
  const VisibilityIconComponent = visibilityOption?.icon;

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-bold sm:text-3xl">
            {setId ? t("titleEdit") : t("titleNew")}
          </h1>
          <SaveIndicator status={autosave.status} onRetry={() => void flush()} />
        </div>
        <Button variant="cta" size="lg" onClick={() => void handleFinish()} disabled={finishing}>
          {t("done")}
        </Button>
      </div>

      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              schedule();
            }}
            maxLength={LIMITS.titleMax}
            placeholder={t("titlePlaceholder")}
            aria-label={t("titleLabel")}
            className="h-12 text-lg font-semibold md:text-lg"
          />
        </div>
        <Textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            schedule();
          }}
          maxLength={LIMITS.descriptionMax}
          placeholder={t("descriptionPlaceholder")}
          aria-label={t("descriptionLabel")}
          className="min-h-20"
        />
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <LanguageSelect
            label={t("termLang")}
            value={termLang}
            onChange={(lang) => {
              if (!lang) return;
              setTermLang(lang);
              schedule();
            }}
          />
          <LanguageSelect
            label={t("definitionLang")}
            value={definitionLang}
            onChange={(lang) => {
              if (!lang) return;
              setDefinitionLang(lang);
              schedule();
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={() => setImportOpen(true)}>
          <ClipboardPaste aria-hidden />
          {t("import")}
        </Button>
        <Button variant="outline" onClick={() => setPrivacyOpen(true)}>
          {VisibilityIconComponent && <VisibilityIconComponent aria-hidden />}
          {t("visibility", { label: t(`options.${visibility}.label`) })}
        </Button>
      </div>

      {completeCount < LIMITS.minCardsToStudy && (
        <p className="rounded-lg bg-secondary px-4 py-3 text-sm text-muted-foreground">
          {t("minCardsHint", { min: LIMITS.minCardsToStudy })}
        </p>
      )}

      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={handleDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable: t("dndInstructions"),
          },
        }}
      >
        <SortableContext items={cards} strategy={verticalListSortingStrategy}>
          <ol ref={listRef} aria-label={t("cards")} className="grid gap-4">
            {cards.map((card, index) => (
              <CardRow
                key={card.id}
                card={card}
                index={index}
                isDuplicate={duplicates.has(card.term.trim().toLocaleLowerCase())}
                onChange={handleCardChange}
                onDelete={handleDelete}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      <button
        type="button"
        onClick={handleAdd}
        className="flex h-20 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-card/40 font-semibold tracking-wide uppercase transition-colors hover:border-brand hover:text-brand-text focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:outline-none"
      >
        <Plus className="size-5" aria-hidden />
        {t("addWord")}
      </button>

      <div className="flex justify-end">
        <Button variant="cta" size="lg" onClick={() => void handleFinish()} disabled={finishing}>
          {t("done")}
        </Button>
      </div>

      <ImportDialog open={importOpen} onOpenChange={setImportOpen} onImport={handleImport} />
      <PrivacyDialog
        open={privacyOpen}
        onOpenChange={setPrivacyOpen}
        visibility={visibility}
        hasPassword={hasPassword}
        allowCopy={allowCopy}
        discoverable={discoverable}
        onSave={handleVisibilitySave}
      />
    </div>
  );
}

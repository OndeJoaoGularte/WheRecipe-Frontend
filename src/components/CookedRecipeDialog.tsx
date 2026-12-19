"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { buildConsumptionDraft } from "@/lib/consumption";
import { isConcretePantryQuantity } from "@/lib/pantry";
import type { Ingredient, Recipe } from "@/types/recipe";
import type { ConsumptionDraftItem, PantryItem, PantryUpdate } from "@/types/pantry";

type CookedRecipeDialogProps = {
  open: boolean;
  recipe: Recipe;
  pantry: PantryItem[];
  ingredients: Ingredient[];
  ingredientNames: Map<string, string>;
  isLoadingPantry?: boolean;
  isSaving?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (updates: PantryUpdate[]) => void;
};

function itemHasDecision(item: ConsumptionDraftItem) {
  return (
    item.removeFromPantry || isConcretePantryQuantity(item.remainingQuantity)
  );
}

export default function CookedRecipeDialog(props: CookedRecipeDialogProps) {
  if (!props.open) return null;
  return <CookedRecipeDialogContent key={props.recipe.id} {...props} />;
}

function CookedRecipeDialogContent({
  recipe,
  pantry,
  ingredients,
  ingredientNames,
  isLoadingPantry = false,
  isSaving = false,
  error = null,
  onClose,
  onConfirm,
}: CookedRecipeDialogProps) {
  const suggested = useMemo(
    () =>
      !isLoadingPantry ? buildConsumptionDraft(recipe, pantry, ingredients) : [],
    [isLoadingPantry, recipe, pantry, ingredients],
  );

  const [overrides, setOverrides] = useState<
    Record<string, Partial<ConsumptionDraftItem>>
  >({});
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const dialogPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogPanelRef.current?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  const drafts = useMemo(
    () =>
      suggested.map((item) => ({
        ...item,
        ...overrides[item.ingredientId],
      })),
    [suggested, overrides],
  );

  const includedDrafts = drafts.filter((item) => item.include);
  const canConfirm =
    includedDrafts.length === 0 || includedDrafts.every(itemHasDecision);

  function resetAndClose() {
    setOverrides({});
    setConfirmError(null);
    onClose();
  }

  function updateDraft(
    ingredientId: string,
    patch: Partial<ConsumptionDraftItem>,
  ) {
    setConfirmError(null);
    setOverrides((current) => ({
      ...current,
      [ingredientId]: { ...current[ingredientId], ...patch },
    }));
  }

  function handleConfirm() {
    if (!canConfirm) {
      setConfirmError(
        "Informe quanto ainda resta de cada item marcado, com uma quantidade concreta, ou use Remover.",
      );
      return;
    }

    const updates: PantryUpdate[] = includedDrafts.map((item) => ({
      ingredientId: item.ingredientId,
      quantity: item.removeFromPantry ? null : item.remainingQuantity.trim(),
    }));

    onConfirm(updates);
  }

  const bannerError = confirmError ?? error;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--ink)]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cooked-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          resetAndClose();
        }
      }}
    >
      <div
        ref={dialogPanelRef}
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[var(--line)] bg-[var(--background)] shadow-2xl outline-none sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-5 py-4">
          <div className="space-y-1">
            <h2
              id="cooked-dialog-title"
              className="font-display text-xl font-bold text-[var(--ink)]"
            >
              Atualizar despensa
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Você decide o que baixar. Informe quanto ainda resta, ou use
              Remover para tirar o item. Confirmar com o campo vazio não apaga
              nada.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSaving}
            aria-label="Fechar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[var(--ink)] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4 sm:max-h-[55dvh]">
          {isLoadingPantry && (
            <p className="text-sm text-[var(--muted)]">Carregando despensa...</p>
          )}

          {!isLoadingPantry && drafts.length === 0 && (
            <p className="rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-4 py-5 text-sm text-[var(--muted)]">
              Nenhum item desta receita está na sua despensa. Nada será alterado.
            </p>
          )}

          {drafts.map((item) => {
            const name =
              ingredientNames.get(item.ingredientId) ?? item.ingredientId;
            const missingDecision = item.include && !itemHasDecision(item);
            const showFieldError = Boolean(confirmError) && missingDecision;

            return (
              <div
                key={item.ingredientId}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5"
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={item.include}
                    onChange={(event) =>
                      updateDraft(item.ingredientId, {
                        include: event.target.checked,
                      })
                    }
                    className="mt-1 h-4 w-4 accent-[var(--secondary)]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-bold text-[var(--ink)]">
                      {name}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--muted)]">
                      Na receita: {item.recipeQuantity} · Na despensa:{" "}
                      {item.currentQuantity}
                    </span>
                  </span>
                </label>

                {item.include && (
                  <div className="mt-3 space-y-2 pl-7">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--muted)]">
                        Quanto ainda resta?
                      </span>
                      <input
                        value={item.remainingQuantity}
                        disabled={item.removeFromPantry}
                        onChange={(event) =>
                          updateDraft(item.ingredientId, {
                            remainingQuantity: event.target.value,
                            removeFromPantry: false,
                          })
                        }
                        placeholder="Ex.: 1/2 pacote"
                        aria-invalid={showFieldError}
                        className={`w-full rounded-xl border bg-[var(--background)] px-3 py-2 text-base text-[var(--ink)] outline-none transition focus:bg-[var(--surface)] disabled:opacity-60 sm:text-sm ${
                          showFieldError
                            ? "border-red-400 focus:border-red-500"
                            : "border-[var(--line)] focus:border-[var(--secondary)]"
                        }`}
                      />
                      {showFieldError && (
                        <span className="block text-xs text-red-700">
                          Informe uma quantidade concreta ou clique em Remover da
                          despensa.
                        </span>
                      )}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft(item.ingredientId, {
                          removeFromPantry: !item.removeFromPantry,
                          remainingQuantity: item.removeFromPantry
                            ? item.remainingQuantity
                            : "",
                        })
                      }
                      aria-pressed={item.removeFromPantry}
                      className={
                        item.removeFromPantry
                          ? "inline-flex min-h-9 items-center rounded-full bg-red-50 px-3 py-1.5 font-display text-xs font-bold text-red-700"
                          : "inline-flex min-h-9 items-center rounded-full border border-[var(--line)] px-3 py-1.5 font-display text-xs font-semibold text-[var(--muted)] transition hover:border-red-200 hover:text-red-700"
                      }
                    >
                      {item.removeFromPantry
                        ? "Será removido — desfazer"
                        : "Remover da despensa"}
                    </button>
                    {item.removeFromPantry && (
                      <p className="text-xs text-red-700">
                        Este item sai da despensa depois de confirmar.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {bannerError && (
          <div
            role="alert"
            className="border-t border-red-200 bg-red-50 px-5 py-2.5 text-sm text-red-700"
          >
            {bannerError}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-[var(--line)] bg-[var(--surface)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:pb-4">
          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSaving}
            className="min-h-11 rounded-full px-4 py-2.5 font-display text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--background)] disabled:opacity-60"
          >
            Agora não
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSaving || isLoadingPantry}
            className="min-h-11 rounded-full bg-[var(--accent)] px-5 py-2.5 font-display text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)] disabled:opacity-60"
          >
            {isSaving ? "Salvando..." : "Confirmar baixa"}
          </button>
        </div>
      </div>
    </div>
  );
}

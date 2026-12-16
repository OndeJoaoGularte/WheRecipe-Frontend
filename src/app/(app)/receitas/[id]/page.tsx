"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  ListChecks,
  ShoppingBasket,
  Sparkles,
  Sun,
  Timer,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import CookedRecipeDialog from "@/components/CookedRecipeDialog";
import { useIngredientMeta } from "@/hooks/useIngredientMeta";
import { useIngredients } from "@/hooks/useIngredients";
import { usePantry } from "@/hooks/usePantry";
import { useRecipe } from "@/hooks/useRecipes";
import { formatMinutes, formatServings } from "@/lib/format";
import { getIngredientNameMap } from "@/services/ingredients";
import type { PantryItem, PantryUpdate } from "@/types/pantry";
import type { Ingredient } from "@/types/recipe";

type RecipeDetailPageProps = {
  params: Promise<{ id: string }>;
};

type IngredientPantryMatch =
  | { inPantry: true; pantryItem: PantryItem; viaName: string | null }
  | { inPantry: false };

function resolveIngredientPantryMatch(
  ingredientRef: string,
  pantryById: Map<string, PantryItem>,
  pantryByFamily: Map<string, PantryItem[]>,
  ingredientNames: Map<string, string>,
): IngredientPantryMatch {
  const exact = pantryById.get(ingredientRef);
  if (exact) {
    return { inPantry: true, pantryItem: exact, viaName: null };
  }

  const familyMatches = pantryByFamily.get(ingredientRef);
  if (familyMatches && familyMatches.length > 0) {
    const first = familyMatches[0];
    return {
      inPantry: true,
      pantryItem: first,
      viaName: ingredientNames.get(first.ingredientId) ?? first.ingredientId,
    };
  }

  return { inPantry: false };
}

type WakeLockSentinelLike = {
  release: () => Promise<void>;
};

export default function RecipeDetailPage({ params }: RecipeDetailPageProps) {
  const { id } = use(params);
  const recipeQuery = useRecipe(id);
  const ingredientsQuery = useIngredients();
  const metaQuery = useIngredientMeta();
  const pantry = usePantry();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(
    () => new Set(),
  );
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(
    () => new Set(),
  );
  const [keepAwake, setKeepAwake] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function syncWakeLock() {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
      };

      if (!keepAwake) {
        await wakeLockRef.current?.release().catch(() => {});
        wakeLockRef.current = null;
        return;
      }

      if (!nav.wakeLock) return;
      try {
        const sentinel = await nav.wakeLock.request("screen");
        if (cancelled) {
          await sentinel.release().catch(() => {});
        } else {
          wakeLockRef.current = sentinel;
        }
      } catch {
        if (!cancelled) setKeepAwake(false);
      }
    }

    syncWakeLock();

    return () => {
      cancelled = true;
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
  }, [keepAwake]);

  const ingredientNames = useMemo(
    () =>
      getIngredientNameMap(
        ingredientsQuery.data ?? [],
        metaQuery.data?.families ?? [],
      ),
    [ingredientsQuery.data, metaQuery.data?.families],
  );

  const pantryLookups = useMemo(() => {
    const pantryById = new Map(
      pantry.items.map((item) => [item.ingredientId, item]),
    );
    const ingredientById = new Map<string, Ingredient>(
      (ingredientsQuery.data ?? []).map((item) => [item.id, item]),
    );
    const pantryByFamily = new Map<string, PantryItem[]>();

    for (const entry of pantry.items) {
      const family = ingredientById.get(entry.ingredientId)?.family;
      if (!family) continue;
      const list = pantryByFamily.get(family) ?? [];
      list.push(entry);
      pantryByFamily.set(family, list);
    }

    return { pantryById, pantryByFamily };
  }, [pantry.items, ingredientsQuery.data]);

  if (recipeQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="h-5 w-36 animate-pulse rounded-full bg-[var(--surface-subtle)]" />
        <div className="mt-5 h-10 w-2/3 animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
        <div className="mt-3 h-5 w-1/2 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-2xl bg-[var(--surface)] border border-[var(--line)]"
            />
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="h-80 animate-pulse rounded-2xl bg-[var(--surface)] border border-[var(--line)]" />
          <div className="h-96 animate-pulse rounded-2xl bg-[var(--surface)] border border-[var(--line)]" />
        </div>
      </div>
    );
  }

  if (recipeQuery.error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p className="font-display text-base font-bold">
            Não foi possível carregar a receita.
          </p>
          <p className="mt-1 text-red-600/90">
            Verifique sua conexão e tente novamente.
          </p>
          <Link
            href="/receitas"
            className="mt-4 inline-flex items-center gap-1.5 font-display text-sm font-bold text-[var(--secondary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar às receitas
          </Link>
        </div>
      </div>
    );
  }

  const recipe = recipeQuery.data;

  if (!recipe) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-center">
          <p className="font-display text-lg font-bold text-[var(--ink)]">
            Receita não encontrada
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ela pode ter sido removida ou o endereço está incorreto.
          </p>
          <Link
            href="/receitas"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--secondary)] px-5 py-2.5 font-display text-sm font-bold text-[var(--background)] transition hover:bg-[var(--secondary-strong)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar para receitas
          </Link>
        </div>
      </div>
    );
  }

  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const ingredientRows = recipe.ingredients.map((item, index) => {
    const key = `${item.ingredientId}-${index}`;
    const name = ingredientNames.get(item.ingredientId) ?? item.ingredientId;
    const match = resolveIngredientPantryMatch(
      item.ingredientId,
      pantryLookups.pantryById,
      pantryLookups.pantryByFamily,
      ingredientNames,
    );
    return { key, item, name, match };
  });

  const requiredRows = ingredientRows.filter((row) => !row.item.optional);
  const matchedRequiredCount = requiredRows.filter(
    (row) => row.match.inPantry,
  ).length;
  const missingRequiredRows = requiredRows.filter((row) => !row.match.inPantry);
  const isCompleteInPantry =
    requiredRows.length > 0 && missingRequiredRows.length === 0;
  const coveragePercent =
    requiredRows.length > 0
      ? Math.round((matchedRequiredCount / requiredRows.length) * 100)
      : 0;

  const totalSteps = recipe.steps.length;
  const completedCount = completedSteps.size;
  const stepsProgress =
    totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;
  const activeStepIndex = recipe.steps.findIndex(
    (_, index) => !completedSteps.has(index),
  );
  const allStepsDone = totalSteps > 0 && completedCount === totalSteps;

  function toggleIngredient(key: string) {
    setCheckedIngredients((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function toggleStep(index: number) {
    setCompletedSteps((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function handleConfirm(updates: PantryUpdate[]) {
    setSaveError(null);
    pantry.applyUpdates.mutate(updates, {
      onSuccess: () => {
        setDialogOpen(false);
        setFeedback(
          updates.length === 0
            ? "Nenhuma alteração na despensa."
            : "Despensa atualizada com a sua escolha.",
        );
      },
      onError: (err) => {
        setSaveError(
          err instanceof Error
            ? err.message
            : "Não foi possível atualizar a despensa. Tente novamente.",
        );
      },
    });
  }

  const nutritionItems = recipe.nutrition
    ? [
        {
          label: "Proteínas",
          value: recipe.nutrition.protein,
          unit: "g",
          accent: "bg-[var(--secondary)]",
        },
        {
          label: "Carboidratos",
          value: recipe.nutrition.carbs,
          unit: "g",
          accent: "bg-[var(--accent)]",
        },
        {
          label: "Gorduras",
          value: recipe.nutrition.fat,
          unit: "g",
          accent: "bg-[var(--highlight)]",
        },
        {
          label: "Açúcares",
          value: recipe.nutrition.sugar,
          unit: "g",
          accent: "bg-[var(--muted)]",
        },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/receitas"
          className="inline-flex min-h-10 items-center gap-1.5 font-display text-sm font-bold text-[var(--secondary)] transition hover:text-[var(--accent-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Voltar às receitas
        </Link>

        {recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--secondary-soft)] px-3 py-1 font-display text-xs font-bold text-[var(--secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Editorial Hero */}
      <header className="mt-4 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_2px_12px_rgba(41,37,36,0.04)] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-4xl">
              {recipe.title}
            </h1>
            <p className="text-base leading-relaxed text-[var(--muted)]">
              {recipe.description}
            </p>
          </div>

          {/* Pantry coverage summary pill/card */}
          {!pantry.isLoading && (
            <div
              className={`shrink-0 rounded-2xl border p-4 lg:w-80 ${
                isCompleteInPantry
                  ? "border-[var(--success-border)] bg-[var(--success-soft)]"
                  : matchedRequiredCount > 0
                    ? "border-[var(--line)] bg-[var(--background)]"
                    : "border-[var(--line)] bg-[var(--background)]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    isCompleteInPantry
                      ? "bg-[var(--success)] text-white"
                      : matchedRequiredCount > 0
                        ? "bg-[var(--highlight)] text-[var(--ink)]"
                        : "bg-[var(--secondary-soft)] text-[var(--secondary)]"
                  }`}
                >
                  {isCompleteInPantry ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden />
                  ) : (
                    <ShoppingBasket className="h-5 w-5" aria-hidden />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`font-display text-sm font-bold ${
                      isCompleteInPantry
                        ? "text-[var(--success)]"
                        : "text-[var(--ink)]"
                    }`}
                  >
                    {isCompleteInPantry
                      ? "Tudo pronto na sua despensa!"
                      : matchedRequiredCount > 0
                        ? `Você tem ${matchedRequiredCount} de ${requiredRows.length} itens (${coveragePercent}%)`
                        : "Nenhum item na sua despensa"}
                  </p>
                  {isCompleteInPantry ? (
                    <p className="mt-0.5 text-xs text-[var(--success)]/90">
                      Todos os ingredientes essenciais estão disponíveis.
                    </p>
                  ) : missingRequiredRows.length > 0 &&
                    matchedRequiredCount > 0 ? (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                      <span className="font-semibold text-[var(--warn)]">
                        Falta:
                      </span>{" "}
                      {missingRequiredRows.map((row) => row.name).join(", ")}
                    </p>
                  ) : (
                    <Link
                      href="/despensa"
                      className="mt-1 inline-block text-xs font-semibold text-[var(--accent-text)] hover:underline"
                    >
                      Cadastrar itens na despensa →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4 Metric Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-5 sm:grid-cols-4">
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--background)] px-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <Clock className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
                Total
              </p>
              <p className="font-display text-sm font-bold text-[var(--ink)]">
                {formatMinutes(totalMinutes)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[var(--background)] px-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--secondary-soft)] text-[var(--secondary)]">
              <Timer className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
                Preparo
              </p>
              <p className="font-display text-sm font-bold text-[var(--ink)]">
                {formatMinutes(recipe.prepTimeMinutes)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[var(--background)] px-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <Flame className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
                Fogo / Forno
              </p>
              <p className="font-display text-sm font-bold text-[var(--ink)]">
                {recipe.cookTimeMinutes > 0
                  ? formatMinutes(recipe.cookTimeMinutes)
                  : "Sem fogo"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[var(--background)] px-3.5 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--highlight-soft)] text-[var(--ink)]">
              <Users className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
                Rendimento
              </p>
              <p className="font-display text-sm font-bold text-[var(--ink)]">
                {formatServings(recipe.servings)}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main 2-column content */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr] lg:items-start lg:gap-8">
        {/* Left Column: Sticky Ingredients + Nutrition */}
        <aside className="space-y-5 lg:sticky lg:top-20">
          {/* Ingredients Card */}
          <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_2px_10px_rgba(41,37,36,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ListChecks
                  className="h-5 w-5 text-[var(--secondary)]"
                  aria-hidden
                />
                <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                  Ingredientes
                </h2>
              </div>
              <span className="rounded-full bg-[var(--background)] px-2.5 py-1 text-xs font-medium text-[var(--muted)]">
                {checkedIngredients.size}/{ingredientRows.length} separados
              </span>
            </div>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Toque em cada item conforme separa na bancada.
            </p>

            <ul className="mt-4 divide-y divide-[var(--line)]">
              {ingredientRows.map(({ key, item, name, match }) => {
                const isChecked = checkedIngredients.has(key);

                return (
                  <li key={key} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => toggleIngredient(key)}
                      aria-pressed={isChecked}
                      className="group flex w-full items-start gap-3 rounded-xl px-1.5 py-1 text-left transition hover:bg-[var(--background)]"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isChecked
                            ? "border-[var(--secondary)] bg-[var(--secondary)] text-[var(--background)]"
                            : "border-[var(--line-strong)] bg-[var(--surface)] group-hover:border-[var(--secondary)]"
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5" aria-hidden />}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className={`text-sm font-medium transition ${
                              isChecked
                                ? "text-[var(--muted)] line-through"
                                : "text-[var(--ink)]"
                            }`}
                          >
                            {name}
                            {item.optional && (
                              <span className="ml-1.5 text-xs font-normal text-[var(--muted)]">
                                (opcional)
                              </span>
                            )}
                          </span>
                          <span className="shrink-0 text-xs font-semibold text-[var(--muted)]">
                            {item.quantity}
                          </span>
                        </span>

                        {!pantry.isLoading && (
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            {match.inPantry ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--success)]">
                                <Check className="h-3 w-3" aria-hidden />
                                {match.viaName
                                  ? `via ${match.viaName} (${match.pantryItem.quantity})`
                                  : `Na despensa (${match.pantryItem.quantity})`}
                              </span>
                            ) : !item.optional ? (
                              <span className="inline-flex items-center rounded-full bg-[var(--warn-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--warn)]">
                                Falta na despensa
                              </span>
                            ) : null}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Nutrition Card */}
          {recipe.nutrition && (
            <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_2px_10px_rgba(41,37,36,0.03)]">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[var(--ink)]">
                  Informação nutricional
                </h2>
                <span className="text-xs text-[var(--muted)]">por porção</span>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[var(--background)] px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                  Valor energético
                </span>
                <span className="font-display text-2xl font-bold text-[var(--ink)]">
                  {recipe.nutrition.calories}{" "}
                  <span className="text-sm font-semibold text-[var(--muted)]">
                    kcal
                  </span>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {nutritionItems.map((macro) => (
                  <div
                    key={macro.label}
                    className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${macro.accent}`}
                        aria-hidden
                      />
                      <span className="text-xs text-[var(--muted)]">
                        {macro.label}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-base font-bold text-[var(--ink)]">
                      {macro.value}
                      <span className="ml-0.5 text-xs font-medium text-[var(--muted)]">
                        {macro.unit}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>

        {/* Right Column: Interactive Steps + Indigo Brand CTA */}
        <div className="space-y-6">
          <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_2px_10px_rgba(41,37,36,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UtensilsCrossed
                  className="h-5 w-5 text-[var(--accent-text)]"
                  aria-hidden
                />
                <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                  Modo de preparo
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--muted)]">
                  {completedCount}/{totalSteps} passos
                </span>
                <button
                  type="button"
                  onClick={() => setKeepAwake((current) => !current)}
                  aria-pressed={keepAwake}
                  title="Mantém a tela ligada enquanto você cozinha"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-xs font-bold transition ${
                    keepAwake
                      ? "border-[var(--highlight)] bg-[var(--highlight)] text-[var(--ink)]"
                      : "border-[var(--line)] bg-[var(--background)] text-[var(--muted)] hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden />
                  {keepAwake ? "Tela acesa" : "Manter tela acesa"}
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--background)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  allStepsDone ? "bg-[var(--success)]" : "bg-[var(--accent)]"
                }`}
                style={{ width: `${stepsProgress}%` }}
              />
            </div>

            <p className="mt-2.5 text-xs text-[var(--muted)]">
              Clique em um passo para marcar como concluído e avançar.
            </p>

            <ol className="mt-5 space-y-3">
              {recipe.steps.map((step, index) => {
                const isDone = completedSteps.has(index);
                const isCurrent = index === activeStepIndex;

                return (
                  <li key={`${index}-${step}`}>
                    <button
                      type="button"
                      onClick={() => toggleStep(index)}
                      aria-pressed={isDone}
                      className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition sm:p-5 ${
                        isDone
                          ? "border-[var(--success-border)] bg-[var(--success-soft)]/50"
                          : isCurrent
                            ? "border-[var(--accent)] bg-[var(--background)] shadow-[0_6px_20px_rgba(249,115,22,0.1)]"
                            : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)] hover:bg-[var(--background)]/50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold transition ${
                          isDone
                            ? "bg-[var(--success)] text-white"
                            : isCurrent
                              ? "bg-[var(--accent)] text-[var(--ink)]"
                              : "bg-[var(--secondary-soft)] text-[var(--secondary)] group-hover:bg-[var(--secondary)] group-hover:text-[var(--background)]"
                        }`}
                      >
                        {isDone ? (
                          <Check className="h-4 w-4" aria-hidden />
                        ) : (
                          index + 1
                        )}
                      </span>

                      <span className="min-w-0 flex-1 space-y-1.5">
                        {isCurrent && (
                          <span className="inline-flex items-center rounded-full bg-[var(--highlight)] px-2.5 py-0.5 font-display text-[11px] font-bold text-[var(--ink)]">
                            Passo atual
                          </span>
                        )}
                        <span
                          className={`block text-[15px] leading-relaxed transition ${
                            isDone
                              ? "text-[var(--muted)] line-through"
                              : "text-[var(--ink)]"
                          }`}
                        >
                          {step}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Brand-signature Indigo CTA block ("A tigela sorri" style) */}
          <section className="relative overflow-hidden rounded-3xl bg-[var(--secondary)] p-6 text-[var(--background)] shadow-[0_12px_32px_rgba(66,72,116,0.22)] sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 p-2">
                  <Image
                    src="/brand/wherecipe-simbolo-cor.svg"
                    alt=""
                    width={32}
                    height={42}
                    className="h-9 w-auto"
                  />
                </div>
                <div className="space-y-1">
                  {allStepsDone && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--highlight)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--ink)]">
                      <Sparkles className="h-3 w-3" aria-hidden />
                      Receita concluída!
                    </span>
                  )}
                  <h2 className="font-display text-xl font-bold text-[var(--background)]">
                    Fiz esta receita
                  </h2>
                  <p className="max-w-lg text-sm leading-relaxed text-[var(--background)]/80">
                    Vamos sugerir o que baixar da despensa. Você confirma item
                    por item e pode informar sobras como 1/2 pacote.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setSaveError(null);
                  setDialogOpen(true);
                }}
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 font-display text-sm font-bold text-[var(--ink)] shadow-sm transition hover:bg-[var(--highlight)]"
              >
                Atualizar despensa
              </button>
            </div>

            {feedback && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-sm font-medium text-[var(--highlight)]">
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                {feedback}
              </p>
            )}
          </section>
        </div>
      </div>

      {ingredientsQuery.data && (
        <CookedRecipeDialog
          open={dialogOpen}
          recipe={recipe}
          pantry={pantry.items}
          ingredients={ingredientsQuery.data}
          ingredientNames={ingredientNames}
          isLoadingPantry={pantry.isLoading}
          isSaving={pantry.applyUpdates.isPending}
          error={saveError}
          onClose={() => {
            setSaveError(null);
            setDialogOpen(false);
          }}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Leaf,
  Refrigerator,
  SlidersHorizontal,
} from "lucide-react";
import RecipeResults from "@/components/RecipeResults";
import { MATCH_IGNORES_QUANTITY_NOTE } from "@/lib/match-copy";
import { useIngredientMeta } from "@/hooks/useIngredientMeta";
import { useIngredients } from "@/hooks/useIngredients";
import { usePantry } from "@/hooks/usePantry";
import { useRecipeMatches } from "@/hooks/useRecipes";
import { getIngredientNameMap } from "@/services/ingredients";

type MatchFilter = "all" | "complete" | "quick";
type DietFilter = "all" | "vegetariano" | "vegano";

export default function CookFromPantryPage() {
  const ingredientsQuery = useIngredients();
  const metaQuery = useIngredientMeta();
  const pantry = usePantry();
  const matchesQuery = useRecipeMatches(pantry.ingredientIds);
  const [filter, setFilter] = useState<MatchFilter>("all");
  const [diet, setDiet] = useState<DietFilter>("all");

  const ingredientNames = useMemo(
    () =>
      getIngredientNameMap(
        ingredientsQuery.data ?? [],
        metaQuery.data?.families ?? [],
      ),
    [ingredientsQuery.data, metaQuery.data?.families],
  );

  const hasItems = pantry.ingredientIds.length > 0;
  const allMatches = useMemo(() => matchesQuery.data ?? [], [matchesQuery.data]);

  const dietScopedMatches = useMemo(() => {
    if (diet === "all") return allMatches;
    return allMatches.filter((m) => m.recipe.tags.includes(diet));
  }, [allMatches, diet]);

  const completeCount = useMemo(
    () => dietScopedMatches.filter((m) => m.isComplete).length,
    [dietScopedMatches],
  );
  const quickCount = useMemo(
    () =>
      dietScopedMatches.filter(
        (m) => m.recipe.prepTimeMinutes + m.recipe.cookTimeMinutes <= 20,
      ).length,
    [dietScopedMatches],
  );
  const vegetarianCount = useMemo(
    () => allMatches.filter((m) => m.recipe.tags.includes("vegetariano")).length,
    [allMatches],
  );
  const veganCount = useMemo(
    () => allMatches.filter((m) => m.recipe.tags.includes("vegano")).length,
    [allMatches],
  );

  const filteredMatches = useMemo(() => {
    if (filter === "complete") {
      return dietScopedMatches.filter((m) => m.isComplete);
    }
    if (filter === "quick") {
      return dietScopedMatches.filter(
        (m) => m.recipe.prepTimeMinutes + m.recipe.cookTimeMinutes <= 20,
      );
    }
    return dietScopedMatches;
  }, [dietScopedMatches, filter]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Fazer receita
          </h1>
          <p className="max-w-xl text-sm text-[var(--muted)] sm:text-base">
            O que dá para preparar hoje usando o que já está salvo na sua
            despensa. {MATCH_IGNORES_QUANTITY_NOTE}
          </p>
        </div>

        <Link
          href="/despensa"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 font-display text-sm font-bold text-[var(--secondary)] shadow-xs transition hover:border-[var(--secondary)] hover:bg-[var(--secondary-soft)]"
        >
          <Refrigerator className="h-4 w-4" aria-hidden />
          Editar despensa
          {hasItems && (
            <span className="rounded-full bg-[var(--secondary-soft)] px-2 py-0.5 text-xs text-[var(--secondary)]">
              {pantry.items.length}
            </span>
          )}
        </Link>
      </header>

      {pantry.error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-sm text-red-700"
        >
          Não foi possível carregar a despensa. Tente novamente.
        </div>
      ) : !hasItems && !pantry.isLoading ? (
        <div className="mt-6 flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary-soft)] text-[var(--secondary)]">
            <Refrigerator className="h-6 w-6" aria-hidden />
          </span>
          <div className="space-y-1">
            <p className="font-display text-lg font-bold text-[var(--ink)]">
              Sua despensa está vazia
            </p>
            <p className="max-w-sm text-sm text-[var(--muted)]">
              Cadastre os itens que você tem em casa para descobrir o que dá
              para cozinhar agora.
            </p>
          </div>
          <Link
            href="/despensa"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 py-2.5 font-display text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)]"
          >
            Ir para a despensa
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Quick Filter Bar (match + diet filters) */}
          {allMatches.length > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
                  Exibir:
                </span>

                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  aria-pressed={filter === "all"}
                  className={
                    filter === "all"
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--secondary)] px-3.5 py-1.5 font-display text-xs font-bold text-[var(--background)] transition"
                      : "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--background)] px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--secondary)]"
                  }
                >
                  Todas ({dietScopedMatches.length})
                </button>

                <button
                  type="button"
                  onClick={() => setFilter("complete")}
                  aria-pressed={filter === "complete"}
                  className={
                    filter === "complete"
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--success)] px-3.5 py-1.5 font-display text-xs font-bold text-white transition"
                      : "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--background)] px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--success)]"
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                  Só com todos os itens ({completeCount})
                </button>

                <button
                  type="button"
                  onClick={() => setFilter("quick")}
                  aria-pressed={filter === "quick"}
                  className={
                    filter === "quick"
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--highlight)] px-3.5 py-1.5 font-display text-xs font-bold text-[var(--ink)] transition"
                      : "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--background)] px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]"
                  }
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  Até 20 min ({quickCount})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                  <Leaf className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden />
                  Dieta:
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setDiet((current) =>
                      current === "vegetariano" ? "all" : "vegetariano",
                    )
                  }
                  aria-pressed={diet === "vegetariano"}
                  className={
                    diet === "vegetariano"
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--success)] px-3.5 py-1.5 font-display text-xs font-bold text-white transition"
                      : "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--background)] px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--success)]"
                  }
                >
                  Vegetariano ({vegetarianCount})
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDiet((current) => (current === "vegano" ? "all" : "vegano"))
                  }
                  aria-pressed={diet === "vegano"}
                  className={
                    diet === "vegano"
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[var(--success)] px-3.5 py-1.5 font-display text-xs font-bold text-white transition"
                      : "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--background)] px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--success)]"
                  }
                >
                  Vegano ({veganCount})
                </button>
              </div>
            </div>
          )}

          <RecipeResults
            matches={filteredMatches}
            ingredientNames={ingredientNames}
            isLoading={matchesQuery.isLoading || pantry.isLoading}
            hasSelection={hasItems}
            error={matchesQuery.error instanceof Error ? matchesQuery.error : null}
          />
        </div>
      )}
    </div>
  );
}

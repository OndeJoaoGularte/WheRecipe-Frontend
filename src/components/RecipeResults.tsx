"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import RecipeCard from "@/components/RecipeCard";
import { MATCH_IGNORES_QUANTITY_NOTE } from "@/lib/match-copy";
import type { RecipeMatch } from "@/types/recipe";

type RecipeResultsProps = {
  matches: RecipeMatch[];
  ingredientNames: Map<string, string>;
  isLoading: boolean;
  hasSelection: boolean;
  error: Error | null;
};

export default function RecipeResults({
  matches,
  ingredientNames,
  isLoading,
  hasSelection,
  error,
}: RecipeResultsProps) {
  const completeMatches = matches.filter((item) => item.isComplete);
  const partialMatches = matches.filter((item) => !item.isComplete);

  return (
    <section className="space-y-6" aria-labelledby="results-heading">
      <h2 id="results-heading" className="sr-only">
        Sugestões de receitas
      </h2>

      {isLoading && (
        <div
          className="grid gap-4 md:grid-cols-2"
          aria-busy="true"
          aria-live="polite"
        >
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
            />
          ))}
        </div>
      )}

      {!isLoading && !hasSelection && (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-10 text-center">
          <p className="text-sm text-[var(--muted)]">
            Cadastre pelo menos um item na despensa para ver sugestões.
          </p>
        </div>
      )}

      {!isLoading && hasSelection && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-sm text-red-700">
          Não foi possível carregar as receitas. Tente novamente.
        </div>
      )}

      {hasSelection && !isLoading && !error && matches.length === 0 && (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-10 text-center">
          <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
            Nenhuma receita combina com esse filtro ainda. Tente limpar o filtro
            ou adicionar mais itens à despensa.
          </p>
        </div>
      )}

      {hasSelection && !isLoading && !error && completeMatches.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--success-soft)] text-[var(--success)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            </span>
            <h3 className="font-display text-lg font-bold text-[var(--ink)]">
              Todos os ingredientes presentes
            </h3>
            <span className="rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--success)]">
              {completeMatches.length}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            {MATCH_IGNORES_QUANTITY_NOTE} Confira as quantidades na despensa
            antes de cozinhar.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {completeMatches.map((match) => (
              <RecipeCard
                key={match.recipe.id}
                recipe={match.recipe}
                match={match}
                ingredientNames={ingredientNames}
              />
            ))}
          </div>
        </div>
      )}

      {hasSelection && !isLoading && !error && partialMatches.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--highlight-soft)] text-[var(--ink)]">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <h3 className="font-display text-lg font-bold text-[var(--ink)]">
              Quase lá — falta pouco
            </h3>
            <span className="rounded-full bg-[var(--highlight-soft)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--ink)]">
              {partialMatches.length}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {partialMatches.map((match) => (
              <RecipeCard
                key={match.recipe.id}
                recipe={match.recipe}
                match={match}
                ingredientNames={ingredientNames}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

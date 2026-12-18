"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import RecipeCard from "@/components/RecipeCard";
import { useIngredientMeta } from "@/hooks/useIngredientMeta";
import { useIngredients } from "@/hooks/useIngredients";
import { usePantry } from "@/hooks/usePantry";
import { useRecipeCatalog } from "@/hooks/useRecipes";
import { normalizeSearchText, selectionCoversRequirement } from "@/lib/ingredients";
import { MATCH_IGNORES_QUANTITY_NOTE } from "@/lib/match-copy";
import { getIngredientNameMap } from "@/services/ingredients";
import type { Recipe, RecipeMatch } from "@/types/recipe";

function computeLocalMatch(
  recipe: Recipe,
  selectedIds: Set<string>,
  ingredients: ReturnType<typeof useIngredients>["data"],
): Pick<
  RecipeMatch,
  "matchedIngredientIds" | "missingIngredientIds" | "isComplete" | "matchRatio"
> | undefined {
  if (selectedIds.size === 0 || !ingredients) return undefined;

  const required = recipe.ingredients.filter((item) => !item.optional);
  if (required.length === 0) return undefined;

  const matchedIngredientIds: string[] = [];
  const missingIngredientIds: string[] = [];

  for (const item of required) {
    if (selectionCoversRequirement(item.ingredientId, selectedIds, ingredients)) {
      matchedIngredientIds.push(item.ingredientId);
    } else {
      missingIngredientIds.push(item.ingredientId);
    }
  }

  if (matchedIngredientIds.length === 0) return undefined;

  return {
    matchedIngredientIds,
    missingIngredientIds,
    matchRatio: matchedIngredientIds.length / required.length,
    isComplete: missingIngredientIds.length === 0,
  };
}

export default function RecipesCatalogPage() {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const recipesQuery = useRecipeCatalog();
  const ingredientsQuery = useIngredients();
  const metaQuery = useIngredientMeta();
  const pantry = usePantry();

  const ingredientNames = useMemo(
    () =>
      getIngredientNameMap(
        ingredientsQuery.data ?? [],
        metaQuery.data?.families ?? [],
      ),
    [ingredientsQuery.data, metaQuery.data?.families],
  );

  const pantryIdSet = useMemo(
    () => new Set(pantry.ingredientIds),
    [pantry.ingredientIds],
  );

  const tags = useMemo(() => {
    const unique = new Set<string>();
    for (const recipe of recipesQuery.data ?? []) {
      for (const tag of recipe.tags) unique.add(tag);
    }
    return [...unique];
  }, [recipesQuery.data]);

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);

    return (recipesQuery.data ?? []).filter((recipe) => {
      const matchesTag = activeTag ? recipe.tags.includes(activeTag) : true;
      if (!matchesTag) return false;
      if (!query) return true;

      const haystack = normalizeSearchText(
        [recipe.title, recipe.description, ...recipe.tags].join(" "),
      );

      return haystack.includes(query);
    });
  }, [activeTag, recipesQuery.data, search]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="max-w-2xl space-y-1.5">
        <h1 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Catálogo de receitas
        </h1>
        <p className="text-sm text-[var(--muted)] sm:text-base">
          Explore todo o acervo por nome ou categoria. Se você já salvou itens
          na despensa, mostramos o que combina. {MATCH_IGNORES_QUANTITY_NOTE}
        </p>
      </header>

      <div className="mt-6 space-y-4">
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome, tag ou descrição..."
            className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-3 pr-10 pl-11 text-base text-[var(--ink)] shadow-[0_1px_3px_rgba(41,37,36,0.03)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)] focus:ring-2 focus:ring-[var(--secondary-soft)] sm:text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>

        {tags.length > 0 && (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={
                activeTag === null
                  ? "shrink-0 rounded-full bg-[var(--secondary)] px-3.5 py-2 font-display text-xs font-bold text-[var(--background)] transition"
                  : "shrink-0 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--secondary)]"
              }
            >
              Todas ({recipesQuery.data?.length ?? 0})
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag === activeTag ? null : tag)}
                className={
                  activeTag === tag
                    ? "shrink-0 rounded-full bg-[var(--secondary)] px-3.5 py-2 font-display text-xs font-bold text-[var(--background)] transition"
                    : "shrink-0 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 font-display text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--secondary)]"
                }
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {recipesQuery.isLoading && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
            />
          ))}
        </div>
      )}

      {recipesQuery.error && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          Não foi possível carregar as receitas.
        </div>
      )}

      {(pantry.error || ingredientsQuery.error) && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          Não foi possível cruzar o catálogo com a sua despensa. As receitas
          continuam disponíveis.
        </div>
      )}

      {!recipesQuery.isLoading && !recipesQuery.error && (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              match={computeLocalMatch(recipe, pantryIdSet, ingredientsQuery.data)}
              ingredientNames={ingredientNames}
            />
          ))}
        </div>
      )}

      {!recipesQuery.isLoading && !recipesQuery.error && filtered.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-10 text-center">
          <p className="text-sm text-[var(--muted)]">
            Nenhuma receita encontrada para essa busca.
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CalendarDays, ShoppingCart, Sparkles } from "lucide-react";
import { useIngredientMeta } from "@/hooks/useIngredientMeta";
import { useIngredients } from "@/hooks/useIngredients";
import { useRecipeCatalog } from "@/hooks/useRecipes";
import { getIngredientNameMap } from "@/services/ingredients";
import type {
  Ingredient,
  IngredientCategory,
  IngredientFamily,
  Recipe,
} from "@/types/recipe";

const WEEK_DAYS = [
  { id: "segunda", label: "Segunda" },
  { id: "terca", label: "Terça" },
  { id: "quarta", label: "Quarta" },
  { id: "quinta", label: "Quinta" },
  { id: "sexta", label: "Sexta" },
  { id: "sabado", label: "Sábado" },
  { id: "domingo", label: "Domingo" },
] as const;

type MealKey = "almoco" | "jantar";

const DEMO_PLAN: Record<string, Record<MealKey, string | null>> = {
  segunda: { almoco: "macarrao-requeijao", jantar: "omelete-simples" },
  terca: { almoco: "frango-refogado", jantar: null },
  quarta: { almoco: null, jantar: "misto-quente" },
  quinta: { almoco: "banana-aveia", jantar: null },
  sexta: { almoco: null, jantar: null },
  sabado: { almoco: null, jantar: null },
  domingo: { almoco: null, jantar: null },
};

function categoryForIngredient(
  ingredientId: string,
  ingredients: Ingredient[],
) {
  const exact = ingredients.find((item) => item.id === ingredientId);
  if (exact) return exact.category;

  const familyMember = ingredients.find((item) => item.family === ingredientId);
  return familyMember?.category ?? "mercearia";
}

function buildShoppingList(
  recipes: Recipe[],
  ingredients: Ingredient[],
  categories: IngredientCategory[],
  families: IngredientFamily[],
) {
  const names = getIngredientNameMap(ingredients, families);
  const grouped = new Map<string, { name: string; quantities: string[] }[]>();

  for (const recipe of recipes) {
    for (const item of recipe.ingredients) {
      if (item.optional) continue;

      const category = categoryForIngredient(item.ingredientId, ingredients);
      const list = grouped.get(category) ?? [];
      const itemName = names.get(item.ingredientId) ?? item.ingredientId;
      const existing = list.find((entry) => entry.name === itemName);

      if (existing) {
        existing.quantities.push(`${item.quantity} (${recipe.title})`);
      } else {
        list.push({
          name: itemName,
          quantities: [`${item.quantity} (${recipe.title})`],
        });
      }

      grouped.set(category, list);
    }
  }

  return categories
    .map((category) => ({
      category,
      items: grouped.get(category.id) ?? [],
    }))
    .filter((group) => group.items.length > 0);
}

export default function WeekPlannerPage() {
  const recipesQuery = useRecipeCatalog();
  const ingredientsQuery = useIngredients();
  const metaQuery = useIngredientMeta();

  const recipesById = useMemo(() => {
    return new Map(
      (recipesQuery.data ?? []).map((recipe) => [recipe.id, recipe]),
    );
  }, [recipesQuery.data]);

  const selectedRecipes = useMemo(() => {
    const ids = Object.values(DEMO_PLAN).flatMap((day) =>
      Object.values(day).filter((id): id is string => Boolean(id)),
    );
    return ids
      .map((id) => recipesById.get(id))
      .filter((recipe): recipe is Recipe => Boolean(recipe));
  }, [recipesById]);

  const shoppingList = useMemo(() => {
    if (!ingredientsQuery.data || !metaQuery.data) return [];
    return buildShoppingList(
      selectedRecipes,
      ingredientsQuery.data,
      metaQuery.data.categories,
      metaQuery.data.families,
    );
  }, [ingredientsQuery.data, metaQuery.data, selectedRecipes]);

  const isLoading =
    recipesQuery.isLoading || ingredientsQuery.isLoading || metaQuery.isLoading;
  const loadError =
    recipesQuery.error || ingredientsQuery.error || metaQuery.error;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--highlight)] px-3 py-1 font-display text-xs font-bold text-[var(--ink)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Prévia demonstrativa · Fase 2
          </span>
          <h1 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Cardápio da semana
          </h1>
          <p className="text-sm text-[var(--muted)] sm:text-base">
            Exemplo visual de como o planejamento semanal gera a lista de
            compras por categoria. Salvar seu próprio cardápio entra na Fase 2.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(320px,1.15fr)_minmax(280px,0.85fr)]">
        <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_2px_10px_rgba(41,37,36,0.03)]">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays
              className="h-5 w-5 text-[var(--secondary)]"
              aria-hidden
            />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              Grade semanal (exemplo)
            </h2>
          </div>

          <div className="space-y-3">
            {WEEK_DAYS.map((day) => {
              const meals = DEMO_PLAN[day.id];

              return (
                <article
                  key={day.id}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--background)]/75 p-3.5"
                >
                  <h3 className="font-display text-sm font-bold text-[var(--secondary)]">
                    {day.label}
                  </h3>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {(["almoco", "jantar"] as const).map((meal) => {
                      const recipeId = meals[meal];
                      const recipe = recipeId ? recipesById.get(recipeId) : null;

                      return (
                        <div
                          key={meal}
                          className={`min-h-16 rounded-xl border px-3 py-2.5 ${
                            recipe
                              ? "border-[var(--line)] bg-[var(--surface)]"
                              : "border-dashed border-[var(--line-strong)] bg-[var(--background)]/60"
                          }`}
                        >
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                            {meal === "almoco" ? "Almoço" : "Jantar"}
                          </p>
                          {isLoading && recipeId ? (
                            <div className="mt-2 h-4 w-28 animate-pulse rounded bg-[var(--surface-subtle)]" />
                          ) : recipe ? (
                            <Link
                              href={`/receitas/${recipe.id}`}
                              className="mt-1 block font-display text-sm font-bold text-[var(--ink)] transition hover:text-[var(--accent-text)]"
                            >
                              {recipe.title}
                            </Link>
                          ) : (
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {loadError && recipeId
                                ? "Receita indisponível"
                                : "Espaço livre"}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_2px_10px_rgba(41,37,36,0.03)] lg:sticky lg:top-20">
          <div className="mb-4 flex items-center gap-2">
            <ShoppingCart
              className="h-5 w-5 text-[var(--accent-text)]"
              aria-hidden
            />
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                Lista do rancho
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Agrupada por categoria a partir das receitas de exemplo.
              </p>
            </div>
          </div>

          {loadError ? (
            <div
              role="alert"
              className="flex min-h-40 items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-4 text-center"
            >
              <p className="text-sm text-red-700">
                Não foi possível montar a lista de exemplo.
              </p>
            </div>
          ) : isLoading || shoppingList.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--background)]/60 px-4 text-center">
              <p className="text-sm text-[var(--muted)]">
                {isLoading
                  ? "Carregando itens do cardápio de exemplo..."
                  : "Nenhum item para listar neste exemplo."}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {shoppingList.map((group) => (
                <section key={group.category.id}>
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--secondary)]">
                    {group.category.name}
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item.name}
                        className="rounded-xl border border-[var(--line)] bg-[var(--background)]/75 px-3 py-2.5"
                      >
                        <p className="font-display text-sm font-bold text-[var(--ink)]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--muted)]">
                          {item.quantities.join(" · ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

import Link from "next/link";
import { CheckCircle2, Clock, Flame, Users } from "lucide-react";
import { formatMinutes, formatServings } from "@/lib/format";
import type { Recipe, RecipeMatch } from "@/types/recipe";

type RecipeCardProps = {
  recipe: Recipe;
  match?: Pick<
    RecipeMatch,
    "matchedIngredientIds" | "missingIngredientIds" | "isComplete" | "matchRatio"
  >;
  ingredientNames?: Map<string, string>;
};

export default function RecipeCard({
  recipe,
  match,
  ingredientNames,
}: RecipeCardProps) {
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const percent = match ? Math.round(match.matchRatio * 100) : null;
  const totalRequired = match
    ? match.matchedIngredientIds.length + match.missingIngredientIds.length
    : null;

  return (
    <Link
      href={`/receitas/${recipe.id}`}
      className="group flex h-full flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[0_1px_4px_rgba(41,37,36,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)]/40 hover:shadow-[0_12px_28px_rgba(66,72,116,0.1)] sm:p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <h3 className="font-display text-lg font-bold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--secondary)]">
              {recipe.title}
            </h3>
            <p className="line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
              {recipe.description}
            </p>
          </div>

          {match && percent !== null && (
            <span
              className={
                match.isComplete
                  ? "inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--success-border)] bg-[var(--success-soft)] px-2.5 py-1 font-display text-xs font-bold text-[var(--success)]"
                  : "inline-flex shrink-0 items-center rounded-full bg-[var(--highlight-soft)] px-2.5 py-1 font-display text-xs font-bold text-[var(--ink)]"
              }
            >
              {match.isComplete ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                  Completa
                </>
              ) : (
                `${percent}%`
              )}
            </span>
          )}
        </div>

        {/* Coverage bar when matched against pantry */}
        {match && percent !== null && totalRequired !== null && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--muted)]">
                {match.matchedIngredientIds.length} de {totalRequired} essenciais
              </span>
              {match.isComplete ? (
                <span className="font-semibold text-[var(--success)]">
                  Pronta para fazer
                </span>
              ) : (
                <span className="font-semibold text-[var(--warn)]">
                  Falta{" "}
                  {match.missingIngredientIds.length === 1
                    ? "1 item"
                    : `${match.missingIngredientIds.length} itens`}
                </span>
              )}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--background)]">
              <div
                className={`h-full rounded-full transition-all ${
                  match.isComplete ? "bg-[var(--success)]" : "bg-[var(--accent)]"
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3 border-t border-[var(--line)] pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden />
            {formatMinutes(totalMinutes)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden />
            {formatServings(recipe.servings)}
          </span>
          {recipe.nutrition && (
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden />
              {recipe.nutrition.calories} kcal
            </span>
          )}
        </div>

        {recipe.tags.length > 0 && !match && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--secondary-soft)] px-2.5 py-0.5 font-display text-[11px] font-bold text-[var(--secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {match && match.missingIngredientIds.length > 0 && (
          <p className="text-xs leading-relaxed text-[var(--warn)]">
            <span className="font-semibold">Falta:</span>{" "}
            {match.missingIngredientIds
              .map((id) => ingredientNames?.get(id) ?? id)
              .join(", ")}
          </p>
        )}
      </div>
    </Link>
  );
}

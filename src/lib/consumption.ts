import type { Ingredient, Recipe } from "@/types/recipe";
import type { ConsumptionDraftItem, PantryItem } from "@/types/pantry";

export function buildConsumptionDraft(
  recipe: Recipe,
  pantry: PantryItem[],
  ingredients: Ingredient[],
): ConsumptionDraftItem[] {
  const pantryById = new Map(pantry.map((item) => [item.ingredientId, item]));
  const ingredientById = new Map(ingredients.map((item) => [item.id, item]));
  const pantryByFamily = new Map<string, PantryItem[]>();

  for (const entry of pantry) {
    const family = ingredientById.get(entry.ingredientId)?.family;
    if (!family) continue;
    const list = pantryByFamily.get(family) ?? [];
    list.push(entry);
    pantryByFamily.set(family, list);
  }

  const drafts: ConsumptionDraftItem[] = [];
  const seen = new Set<string>();

  for (const item of recipe.ingredients) {
    if (item.optional) continue;

    const exact = pantryById.get(item.ingredientId);
    const matches = exact ? [exact] : (pantryByFamily.get(item.ingredientId) ?? []);
    if (matches.length === 0) continue;

    const isAmbiguousFamily = !exact && matches.length > 1;

    for (const match of matches) {
      if (seen.has(match.ingredientId)) continue;
      seen.add(match.ingredientId);

      drafts.push({
        ingredientId: match.ingredientId,
        recipeQuantity: item.quantity,
        currentQuantity: match.quantity,
        include: !isAmbiguousFamily,
        remainingQuantity: "",
        removeFromPantry: false,
      });
    }
  }

  return drafts;
}

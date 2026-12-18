import { apiFetch } from "@/lib/api";
import type { PantryItem, PantryUpdate } from "@/types/pantry";

type PantryResponse = { data: PantryItem[] };

export async function getPantry(): Promise<PantryItem[]> {
  const response = await apiFetch<PantryResponse>("/pantry");
  return response.data;
}

function assertConcreteQuantity(quantity: string) {
  if (!quantity) {
    throw new Error("Informe uma quantidade concreta, como 1 unidade ou 200 g.");
  }
  if (quantity.toLowerCase() === "a gosto") {
    throw new Error("Informe uma quantidade concreta, como 1 unidade ou 200 g.");
  }
}

export async function upsertPantryItem(item: PantryItem): Promise<PantryItem[]> {
  const quantity = item.quantity.trim();
  assertConcreteQuantity(quantity);

  const response = await apiFetch<PantryResponse>("/pantry/items", {
    method: "PUT",
    body: JSON.stringify({
      ingredientId: item.ingredientId,
      quantity,
    }),
  });
  return response.data;
}

export async function removePantryItem(
  ingredientId: string,
): Promise<PantryItem[]> {
  const response = await apiFetch<PantryResponse>(
    `/pantry/items/${encodeURIComponent(ingredientId)}`,
    { method: "DELETE" },
  );
  return response.data;
}

export async function applyPantryUpdates(
  updates: PantryUpdate[],
): Promise<PantryItem[]> {
  for (const update of updates) {
    if (update.quantity === null) continue;
    assertConcreteQuantity(update.quantity.trim());
  }

  const response = await apiFetch<PantryResponse>("/pantry/apply", {
    method: "POST",
    body: JSON.stringify({ updates }),
  });
  return response.data;
}

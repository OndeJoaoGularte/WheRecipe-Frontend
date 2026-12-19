"use client";

import Link from "next/link";
import { ChefHat } from "lucide-react";
import PantryPanel from "@/components/PantryPanel";
import { useIngredientMeta } from "@/hooks/useIngredientMeta";
import { useIngredients } from "@/hooks/useIngredients";
import { usePantry } from "@/hooks/usePantry";
import type { PantryItem } from "@/types/pantry";

export default function PantryPage() {
  const ingredientsQuery = useIngredients();
  const metaQuery = useIngredientMeta();
  const pantry = usePantry();
  const isSaving = pantry.upsert.isPending || pantry.remove.isPending;
  const mutationError = pantry.upsert.error ?? pantry.remove.error;
  const hasItems = pantry.items.length > 0;
  const isLoading =
    ingredientsQuery.isLoading || metaQuery.isLoading || pantry.isLoading;

  function handleUpsert(item: PantryItem) {
    pantry.remove.reset();
    pantry.upsert.mutate(item);
  }

  function handleRemove(ingredientId: string) {
    pantry.upsert.reset();
    pantry.remove.mutate(ingredientId);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Despensa
          </h1>
          <p className="max-w-xl text-sm text-[var(--muted)] sm:text-base">
            Adicione o que você já tem em casa com um toque e ajuste as
            quantidades quando quiser.
          </p>
        </div>

        {isLoading ? (
          <div className="h-11 w-40 animate-pulse rounded-full bg-[var(--surface-subtle)]" />
        ) : hasItems ? (
          <Link
            href="/cozinhar"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-display text-sm font-bold text-[var(--ink)] shadow-[0_6px_18px_rgba(249,115,22,0.22)] transition hover:bg-[var(--highlight)]"
          >
            <ChefHat className="h-4 w-4" aria-hidden />
            Fazer receita
          </Link>
        ) : (
          <p className="rounded-full border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--muted)] sm:text-sm">
            Adicione um item para liberar “Fazer receita”
          </p>
        )}
      </header>

      {isLoading && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-3xl border border-[var(--line)] bg-[var(--surface)]" />
          <div className="h-96 animate-pulse rounded-3xl border border-[var(--line)] bg-[var(--surface)]" />
        </div>
      )}

      {(ingredientsQuery.error || metaQuery.error || pantry.error) && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-sm text-red-700"
        >
          Não foi possível carregar a despensa.
        </div>
      )}

      {mutationError && (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {mutationError instanceof Error
            ? mutationError.message
            : "Não foi possível salvar a alteração na despensa."}
        </div>
      )}

      {ingredientsQuery.data &&
        metaQuery.data &&
        !pantry.isLoading &&
        !pantry.error && (
          <PantryPanel
            ingredients={ingredientsQuery.data}
            categories={metaQuery.data.categories}
            items={pantry.items}
            isSaving={isSaving}
            onUpsert={handleUpsert}
            onRemove={handleRemove}
          />
        )}
    </div>
  );
}

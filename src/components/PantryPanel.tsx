"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { groupIngredientsByCategory } from "@/lib/ingredients";
import { isConcretePantryQuantity } from "@/lib/pantry";
import type { Ingredient, IngredientCategory } from "@/types/recipe";
import type { PantryItem } from "@/types/pantry";

type PantryPanelProps = {
  ingredients: Ingredient[];
  categories: IngredientCategory[];
  items: PantryItem[];
  onUpsert: (item: PantryItem) => void;
  onRemove: (ingredientId: string) => void;
  isSaving?: boolean;
};

type MobileTab = "add" | "saved";

const QUICK_QUANTITIES = [
  "1 unidade",
  "1 pacote",
  "500 g",
  "1/2 xícara",
] as const;

export default function PantryPanel({
  ingredients,
  categories,
  items,
  onUpsert,
  onRemove,
  isSaving = false,
}: PantryPanelProps) {
  const [search, setSearch] = useState("");
  const [draftQuantity, setDraftQuantity] = useState("1 unidade");
  const [draftError, setDraftError] = useState<string | null>(null);
  const [openCategoryIds, setOpenCategoryIds] = useState<string[]>([
    categories[0]?.id ?? "",
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingQuantity, setEditingQuantity] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("add");

  const byId = useMemo(
    () => new Map(ingredients.map((ingredient) => [ingredient.id, ingredient])),
    [ingredients],
  );

  const pantryIds = useMemo(
    () => new Set(items.map((item) => item.ingredientId)),
    [items],
  );

  const available = useMemo(
    () => ingredients.filter((ingredient) => !pantryIds.has(ingredient.id)),
    [ingredients, pantryIds],
  );

  const groupedAvailable = useMemo(
    () => groupIngredientsByCategory(available, categories, search),
    [available, categories, search],
  );

  const isSearching = search.trim().length > 0;

  function toggleCategory(id: string) {
    setOpenCategoryIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function quickAdd(ingredientId: string) {
    const quantity = draftQuantity.trim() || "1 unidade";
    if (!isConcretePantryQuantity(quantity)) {
      setDraftError(
        "Informe uma quantidade concreta, como 1 unidade ou 200 g.",
      );
      return;
    }
    setDraftError(null);
    onUpsert({ ingredientId, quantity });
  }

  function startEdit(item: PantryItem) {
    setEditingId(item.ingredientId);
    setEditingQuantity(item.quantity);
    setEditError(null);
  }

  function saveEdit() {
    if (!editingId) return;
    const quantity = editingQuantity.trim();
    if (!isConcretePantryQuantity(quantity)) {
      setEditError(
        "Informe uma quantidade concreta. Para tirar o item, use Remover.",
      );
      return;
    }
    onUpsert({ ingredientId: editingId, quantity });
    setEditingId(null);
    setEditingQuantity("");
    setEditError(null);
  }

  return (
    <section className="space-y-4" aria-labelledby="pantry-heading">
      <h2 id="pantry-heading" className="sr-only">
        Gerenciar despensa
      </h2>

      {/* Mobile segmented tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("add")}
          className={
            mobileTab === "add"
              ? "rounded-full bg-[var(--secondary)] px-3 py-2.5 font-display text-sm font-bold text-[var(--background)] transition"
              : "rounded-full px-3 py-2.5 font-display text-sm font-semibold text-[var(--muted)]"
          }
        >
          Adicionar
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("saved")}
          className={
            mobileTab === "saved"
              ? "rounded-full bg-[var(--secondary)] px-3 py-2.5 font-display text-sm font-bold text-[var(--background)] transition"
              : "rounded-full px-3 py-2.5 font-display text-sm font-semibold text-[var(--muted)]"
          }
        >
          Na despensa
          {items.length > 0 ? ` (${items.length})` : ""}
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        {/* Left: Add ingredients */}
        <div
          className={`flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_2px_10px_rgba(41,37,36,0.03)] ${
            mobileTab === "add" ? "flex" : "hidden"
          } lg:flex`}
        >
          <div className="space-y-3 border-b border-[var(--line)] p-4 sm:p-5">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                Adicionar ingredientes
              </h3>
              <p className="text-xs text-[var(--muted)] sm:text-sm">
                Defina a quantidade padrão abaixo e toque no item para salvar na
                hora.
              </p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar ingrediente ou categoria..."
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--background)] py-2.5 pr-9 pl-10 text-base text-[var(--ink)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--secondary)] focus:bg-[var(--surface)] sm:text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>

            {/* Quantity + Quick chips */}
            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--muted)]">
                  Quantidade ao adicionar
                </span>
                <input
                  value={draftQuantity}
                  onChange={(event) => {
                    setDraftQuantity(event.target.value);
                    setDraftError(null);
                  }}
                  placeholder="Ex.: 1 pacote, 1/2 xícara, 2 unidades"
                  aria-invalid={Boolean(draftError)}
                  className={`w-full rounded-xl border bg-[var(--background)] px-3.5 py-2 text-base text-[var(--ink)] outline-none transition focus:bg-[var(--surface)] sm:text-sm ${
                    draftError
                      ? "border-red-400 focus:border-red-500"
                      : "border-[var(--line)] focus:border-[var(--secondary)]"
                  }`}
                />
                {draftError && (
                  <p role="alert" className="text-xs text-red-700">
                    {draftError}
                  </p>
                )}
              </label>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_QUANTITIES.map((preset) => {
                  const isActive = draftQuantity.trim() === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setDraftQuantity(preset);
                        setDraftError(null);
                      }}
                      className={
                        isActive
                          ? "rounded-full bg-[var(--highlight)] px-2.5 py-1 font-display text-xs font-bold text-[var(--ink)] transition"
                          : "rounded-full border border-[var(--line)] bg-[var(--background)] px-2.5 py-1 font-display text-xs font-medium text-[var(--muted)] transition hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
                      }
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="max-h-[58dvh] space-y-2.5 overflow-y-auto overscroll-contain p-4 sm:p-5 lg:max-h-[60dvh]">
            {groupedAvailable.map(({ category, ingredients: categoryItems }) => {
              const isOpen =
                isSearching || openCategoryIds.includes(category.id);

              return (
                <div
                  key={category.id}
                  className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--background)]/70"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!isSearching) toggleCategory(category.id);
                    }}
                    aria-expanded={isOpen}
                    className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--surface-subtle)]/60"
                  >
                    <span className="font-display text-sm font-bold text-[var(--ink)]">
                      {category.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="rounded-full bg-[var(--secondary-soft)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--secondary)]">
                        {categoryItems.length}
                      </span>
                      <ChevronDown
                        aria-hidden
                        className={`h-4 w-4 text-[var(--muted)] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="grid grid-cols-1 gap-2 border-t border-[var(--line)] bg-[var(--surface)]/70 p-3 sm:grid-cols-2">
                      {categoryItems.map((ingredient) => (
                        <button
                          key={ingredient.id}
                          type="button"
                          disabled={isSaving}
                          onClick={() => quickAdd(ingredient.id)}
                          className="group flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-left text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50 disabled:opacity-60"
                        >
                          <span className="truncate">{ingredient.name}</span>
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-[var(--accent-text)] transition group-hover:bg-[var(--accent)] group-hover:text-[var(--ink)]">
                            <Plus className="h-3.5 w-3.5" aria-hidden />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {groupedAvailable.length === 0 && (
              <p className="py-6 text-center text-sm text-[var(--muted)]">
                {isSearching
                  ? `Nenhum ingrediente encontrado para “${search.trim()}”.`
                  : "Todos os ingredientes disponíveis já estão na sua despensa!"}
              </p>
            )}
          </div>
        </div>

        {/* Right: Saved items */}
        <div
          className={`flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_2px_10px_rgba(41,37,36,0.03)] lg:sticky lg:top-20 ${
            mobileTab === "saved" ? "flex" : "hidden"
          } lg:flex`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] p-4 sm:p-5">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                Na despensa
              </h3>
              <p className="text-xs text-[var(--muted)] sm:text-sm">
                {items.length === 0
                  ? "Ainda vazia — toque em qualquer item ao lado."
                  : `${items.length} ${items.length === 1 ? "item salvo" : "itens salvos"}.`}
              </p>
            </div>
            {items.length > 0 && (
              <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 font-display text-xs font-bold text-[var(--success)]">
                {items.length} {items.length === 1 ? "item" : "itens"}
              </span>
            )}
          </div>

          <div className="max-h-[58dvh] overflow-y-auto overscroll-contain p-4 sm:p-5 lg:max-h-[65dvh]">
            {items.length === 0 ? (
              <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--background)]/60 px-4 text-center">
                <p className="max-w-xs text-sm text-[var(--muted)]">
                  Seus ingredientes aparecem aqui assim que você tocar em
                  adicionar.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {items.map((item) => {
                  const name =
                    byId.get(item.ingredientId)?.name ?? item.ingredientId;
                  const isEditing = editingId === item.ingredientId;

                  return (
                    <li
                      key={item.ingredientId}
                      className="rounded-2xl border border-[var(--line)] bg-[var(--background)]/75 px-3.5 py-3"
                    >
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <p className="font-display text-sm font-bold text-[var(--ink)]">
                            {name}
                          </p>
                          <input
                            value={editingQuantity}
                            onChange={(event) =>
                              setEditingQuantity(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") saveEdit();
                              if (event.key === "Escape") {
                                setEditingId(null);
                                setEditError(null);
                              }
                            }}
                            placeholder="Ex.: 1/2 pacote"
                            autoFocus
                            className="w-full rounded-xl border border-[var(--secondary)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--ink)] outline-none sm:text-sm"
                          />
                          {editError && (
                            <p role="alert" className="text-xs text-red-700">
                              {editError}
                            </p>
                          )}
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={saveEdit}
                              disabled={isSaving}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--secondary)] px-4 py-1.5 font-display text-xs font-bold text-[var(--background)] transition hover:bg-[var(--secondary-strong)]"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden />
                              Salvar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditError(null);
                              }}
                              className="min-h-9 rounded-full px-3.5 py-1.5 font-display text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface)]"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-[var(--ink)]">
                              {name}
                            </p>
                            <p className="text-xs text-[var(--muted)]">
                              {item.quantity}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              aria-label={`Editar ${name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--secondary)] transition hover:bg-[var(--secondary-soft)]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemove(item.ingredientId)}
                              disabled={isSaving}
                              aria-label={`Remover ${name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

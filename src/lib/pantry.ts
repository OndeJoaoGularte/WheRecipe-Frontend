const CONCRETE_PANTRY_QUANTITY_REGEX =
  /^(?!.*(?:^|[^\p{L}\p{N}_])[aàá]\s+gosto(?=$|[^\p{L}\p{N}_])).+$/iu;

export function isConcretePantryQuantity(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && CONCRETE_PANTRY_QUANTITY_REGEX.test(trimmed);
}

export type CostType = "TRANSPORT" | "ACCOMMODATION" | "MEALS" | "OTHER";
export type CostCurrency = "PLN" | "EUR" | "USD" | "GBP" | "CHF";

export const COST_TYPE_OPTIONS: { value: CostType; label: string }[] = [
  { value: "TRANSPORT", label: "Transport" },
  { value: "ACCOMMODATION", label: "Zakwaterowanie" },
  { value: "MEALS", label: "Wyżywienie" },
  { value: "OTHER", label: "Inne" },
];

export const COST_TYPE_LABELS: Record<CostType, string> = Object.fromEntries(
  COST_TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<CostType, string>;

export const CURRENCY_OPTIONS: CostCurrency[] = ["PLN", "EUR", "USD", "GBP", "CHF"];

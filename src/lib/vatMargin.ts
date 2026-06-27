import Decimal from "decimal.js";

/**
 * Lokalna konfiguracja decimal.js (precyzja, zaokrąglanie) wyizolowana przez
 * `clone`, żeby nie nadpisywać globalnej konfiguracji biblioteki dla innych
 * modułów, które mogłyby importować "decimal.js" z innymi oczekiwaniami.
 */
const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export type CostBucket = "EU" | "NON_EU";

export interface CostItemInput {
  amount: Decimal.Value;
  bucket: CostBucket;
}

export interface VatMarginInput {
  /** Cena sprzedaży imprezy — kwota brutto płacona przez klienta. */
  salePrice: Decimal.Value;
  /** Koszty bezpośrednie (dla bezpośredniej korzyści turysty), z przypisanym koszykiem UE/poza UE. */
  costItems: CostItemInput[];
}

export interface VatMarginResult {
  /** Suma faktur sprzedaży (cena sprzedaży brutto) — przekazana na wejściu, zwrócona też na wyjściu dla wygody UI. */
  salePrice: Decimal;
  totalCosts: Decimal;
  nonEuCosts: Decimal;
  euCosts: Decimal;
  /** Marża brutto = cena sprzedaży − suma kosztów bezpośrednich. Może być ujemna (strata). */
  grossMargin: Decimal;
  /** Udział kosztów poza UE w sumie kosztów bezpośrednich, w pełnej precyzji (0, gdy suma kosztów = 0). */
  nonEuProportion: Decimal;
  /** Część marży przypisana do usług poza UE — to jednocześnie podstawa i podatek (stawka 0%). */
  nonEuMargin: Decimal;
  /** Część marży brutto przypisana do usług w UE, przed odliczeniem VAT. */
  euMarginGross: Decimal;
  /** VAT należny od części unijnej, metodą "w stu" (stawka 23%). */
  vatDue: Decimal;
  /** Część marży UE po odliczeniu VAT. */
  euMarginNet: Decimal;
  /** Łączna marża netto (poza UE + UE po VAT). */
  totalNetMargin: Decimal;
  isNegativeMargin: boolean;
}

export const VAT_RATE = 23;
const MONEY_DECIMAL_PLACES = 2;

/** Zaokrąglanie kwot pieniężnych do 2 miejsc (bankers'/half-up) — używane też poza tym modułem przy przeliczeniach walutowych. */
export function roundMoney(value: Decimal.Value): Decimal {
  return new D(value).toDecimalPlaces(MONEY_DECIMAL_PLACES, Decimal.ROUND_HALF_UP);
}

function sumByBucket(costItems: CostItemInput[], bucket: CostBucket): Decimal {
  return costItems
    .filter((item) => item.bucket === bucket)
    .reduce((sum, item) => sum.plus(new D(item.amount)), new D(0));
}

/**
 * Rozliczenie VAT marża (art. 119 ustawy o VAT) metodą proporcji kosztowej
 * dla imprez turystycznych realizowanych częściowo w UE, częściowo poza UE.
 *
 * Kolejność obliczeń jest istotna dla dokładności: `euMarginGross` i
 * `euMarginNet` są liczone jako reszta (grossMargin − nonEuMargin,
 * euMarginGross − vatDue), nie przez niezależne wzory — dzięki temu
 * `nonEuMargin + euMarginNet + vatDue` sumuje się dokładnie do `grossMargin`,
 * bez błędów zaokrąglenia o 0,01 zł.
 *
 * Przy ujemnej marży (stracie) wzór liczy się dosłownie — VAT nie jest
 * zerowany. Wołający (UI) odpowiada za pokazanie ostrzeżenia, gdy
 * `isNegativeMargin === true`.
 */
export function calculateVatMargin(input: VatMarginInput): VatMarginResult {
  const salePrice = new D(input.salePrice);

  const nonEuCosts = sumByBucket(input.costItems, "NON_EU");
  const euCosts = sumByBucket(input.costItems, "EU");
  const totalCosts = nonEuCosts.plus(euCosts);

  const grossMargin = salePrice.minus(totalCosts);

  const nonEuProportion = totalCosts.isZero() ? new D(0) : nonEuCosts.div(totalCosts);

  const nonEuMargin = roundMoney(grossMargin.times(nonEuProportion));
  const euMarginGross = grossMargin.minus(nonEuMargin);

  const vatDue = roundMoney(euMarginGross.times(VAT_RATE).div(100 + VAT_RATE));
  const euMarginNet = euMarginGross.minus(vatDue);

  const totalNetMargin = nonEuMargin.plus(euMarginNet);

  return {
    salePrice,
    totalCosts,
    nonEuCosts,
    euCosts,
    grossMargin,
    nonEuProportion,
    nonEuMargin,
    euMarginGross,
    vatDue,
    euMarginNet,
    totalNetMargin,
    isNegativeMargin: grossMargin.isNegative(),
  };
}

/** Parsuje kwotę z formularza (przecinek lub punkt jako separator dziesiętny). `null` gdy puste/niepoprawne. */
export function parseAmountInput(raw: string): Decimal | null {
  const normalized = raw.trim().replace(",", ".");
  if (normalized === "") return null;
  try {
    const value = new D(normalized);
    return value.isFinite() ? value : null;
  } catch {
    return null;
  }
}

/** Formatuje kwotę do wyświetlenia w UI/CSV w polskim formacie, np. "1234,56". */
export function formatPLN(value: Decimal.Value): string {
  return roundMoney(value).toFixed(MONEY_DECIMAL_PLACES).replace(".", ",");
}

/** Wynik rozliczenia sformatowany do prostych stringów — bezpieczny jako props między Server/Client Component. */
export interface VatMarginDisplay {
  salePrice: string;
  totalCosts: string;
  nonEuCosts: string;
  euCosts: string;
  grossMargin: string;
  nonEuProportionPct: string;
  nonEuMargin: string;
  euMarginGross: string;
  vatDue: string;
  euMarginNet: string;
  totalNetMargin: string;
  isNegativeMargin: boolean;
}

export function toDisplay(result: VatMarginResult): VatMarginDisplay {
  return {
    salePrice: formatPLN(result.salePrice),
    totalCosts: formatPLN(result.totalCosts),
    nonEuCosts: formatPLN(result.nonEuCosts),
    euCosts: formatPLN(result.euCosts),
    grossMargin: formatPLN(result.grossMargin),
    nonEuProportionPct: `${result.nonEuProportion.times(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2).replace(".", ",")}%`,
    nonEuMargin: formatPLN(result.nonEuMargin),
    euMarginGross: formatPLN(result.euMarginGross),
    vatDue: formatPLN(result.vatDue),
    euMarginNet: formatPLN(result.euMarginNet),
    totalNetMargin: formatPLN(result.totalNetMargin),
    isNegativeMargin: result.isNegativeMargin,
  };
}

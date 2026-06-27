const NBP_TABLE = "A";
const LOOKBACK_WINDOW_DAYS = 10;

export type FxCurrency = "EUR" | "USD" | "GBP" | "CHF";

export const FX_CURRENCIES: FxCurrency[] = ["EUR", "USD", "GBP", "CHF"];

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Okno wyszukiwania kursu: kończy się dzień przed datą dokumentu i sięga
 * `LOOKBACK_WINDOW_DAYS` dni wstecz. Zawsze trafia w "dzień roboczy poprzedzający
 * transakcję" (art. 31a ustawy o VAT), nawet gdy ten dzień wypada na weekend/święto
 * i NBP nie opublikował dla niego kursu.
 */
export function getRateLookupWindow(documentDate: string): { start: string; end: string } {
  const end = parseIsoDate(documentDate);
  end.setUTCDate(end.getUTCDate() - 1);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - LOOKBACK_WINDOW_DAYS);
  return { start: toIsoDate(start), end: toIsoDate(end) };
}

export interface NbpRateResult {
  rate: string;
  rateDate: string;
}

interface NbpRangeResponse {
  rates: { effectiveDate: string; mid: number }[];
}

/**
 * Pobiera ostatni opublikowany przez NBP kurs średni (tabela A) z dnia roboczego
 * poprzedzającego `documentDate`. Zwraca `null`, gdy NBP nie ma żadnego kursu w oknie
 * wyszukiwania (np. data spoza zakresu danych NBP) albo przy błędzie sieci/API.
 */
export async function fetchNbpRate(currency: FxCurrency, documentDate: string): Promise<NbpRateResult | null> {
  const { start, end } = getRateLookupWindow(documentDate);
  const url = `https://api.nbp.pl/api/exchangerates/rates/${NBP_TABLE}/${currency}/${start}/${end}/?format=json`;

  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch {
    return null;
  }
  if (!response.ok) return null;

  const data = (await response.json()) as NbpRangeResponse;
  if (!data.rates || data.rates.length === 0) return null;

  const latest = data.rates[data.rates.length - 1];
  return { rate: latest.mid.toString(), rateDate: latest.effectiveDate };
}

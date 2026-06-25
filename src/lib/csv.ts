import { calculateVatMargin, formatPLN, toDisplay, type CostBucket } from "@/lib/vatMargin";

const BOM = String.fromCharCode(0xfeff);
const DELIMITER = ";";
const dateFormatter = new Intl.DateTimeFormat("pl-PL");

function csvField(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return /[;"\n\r]/.test(value) ? `"${escaped}"` : escaped;
}

function csvRow(fields: string[]): string {
  return `${fields.map(csvField).join(DELIMITER)}\r\n`;
}

export interface EventForCsv {
  name: string;
  client: string | null;
  eventDate: Date;
  salePrice: string;
  notes: string | null;
  costItems: { description: string; country: string | null; bucket: CostBucket; amount: string }[];
}

/** CSV jednej imprezy: dane podstawowe, lista kosztów, pełne rozliczenie VAT marża. */
export function buildEventCsv(event: EventForCsv): string {
  const display = toDisplay(calculateVatMargin({ salePrice: event.salePrice, costItems: event.costItems }));

  const lines: string[] = [
    csvRow(["Impreza", event.name]),
    ...(event.client ? [csvRow(["Klient", event.client])] : []),
    csvRow(["Data imprezy", dateFormatter.format(event.eventDate)]),
    csvRow(["Cena sprzedaży (brutto)", formatPLN(event.salePrice)]),
    csvRow([]),
    csvRow(["Opis kosztu", "Kraj", "Koszyk VAT", "Kwota"]),
    ...event.costItems.map((item) =>
      csvRow([
        item.description,
        item.country ?? "",
        item.bucket === "EU" ? "UE (23%)" : "poza UE (0%)",
        formatPLN(item.amount),
      ]),
    ),
    csvRow([]),
    csvRow(["Suma kosztów bezpośrednich", display.totalCosts]),
    csvRow(["— w tym poza UE", display.nonEuCosts]),
    csvRow(["— w tym UE", display.euCosts]),
    csvRow(["Marża brutto", display.grossMargin]),
    csvRow([`Proporcja poza UE (${display.nonEuProportionPct})`, display.nonEuMargin]),
    csvRow(["Marża UE brutto", display.euMarginGross]),
    csvRow(["VAT należny (23%)", display.vatDue]),
    csvRow(["Marża UE netto", display.euMarginNet]),
    csvRow(["Łączna marża netto", display.totalNetMargin]),
  ];

  return BOM + lines.join("");
}

/** CSV zbiorczy: jeden wiersz podsumowania na każdą imprezę. */
export function buildEventsListCsv(events: EventForCsv[]): string {
  const lines: string[] = [
    csvRow([
      "Nazwa",
      "Klient",
      "Data",
      "Cena sprzedaży",
      "Suma kosztów",
      "Proporcja poza UE",
      "Marża netto",
      "VAT należny",
    ]),
  ];

  for (const event of events) {
    const display = toDisplay(calculateVatMargin({ salePrice: event.salePrice, costItems: event.costItems }));
    lines.push(
      csvRow([
        event.name,
        event.client ?? "",
        dateFormatter.format(event.eventDate),
        formatPLN(event.salePrice),
        display.totalCosts,
        display.nonEuProportionPct,
        display.totalNetMargin,
        display.vatDue,
      ]),
    );
  }

  return BOM + lines.join("");
}

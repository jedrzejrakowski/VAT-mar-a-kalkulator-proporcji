import Decimal from "decimal.js";
import { calculateVatMargin, formatPLN, toDisplay, type CostBucket } from "@/lib/vatMargin";
import { COST_TYPE_LABELS, type CostCurrency, type CostType } from "@/lib/costTypes";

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

function sumAmounts(amounts: string[]): string {
  return amounts.reduce((sum, amount) => sum.plus(new Decimal(amount)), new Decimal(0)).toString();
}

export interface SaleInvoiceForCsv {
  client: string;
  invoiceNumber: string | null;
  invoiceDate: Date;
  amount: string;
}

export interface CostItemForCsv {
  description: string;
  country: string | null;
  bucket: CostBucket;
  costType: CostType;
  documentNumber: string | null;
  documentDate: Date;
  currency: CostCurrency;
  amountForeign: string;
  exchangeRate: string;
  amount: string;
}

export interface EventForCsv {
  name: string;
  eventDate: Date;
  notes: string | null;
  saleInvoices: SaleInvoiceForCsv[];
  costItems: CostItemForCsv[];
}

/** CSV jednej imprezy: faktury sprzedaży, lista kosztów, pełne rozliczenie VAT marża. */
export function buildEventCsv(event: EventForCsv): string {
  const salePrice = sumAmounts(event.saleInvoices.map((invoice) => invoice.amount));
  const display = toDisplay(calculateVatMargin({ salePrice, costItems: event.costItems }));

  const lines: string[] = [
    csvRow(["Impreza", event.name]),
    csvRow(["Data imprezy", dateFormatter.format(event.eventDate)]),
    csvRow([]),
    csvRow(["Faktury sprzedaży"]),
    csvRow(["Klient", "Nr faktury", "Data faktury", "Kwota"]),
    ...event.saleInvoices.map((invoice) =>
      csvRow([
        invoice.client,
        invoice.invoiceNumber ?? "",
        dateFormatter.format(invoice.invoiceDate),
        formatPLN(invoice.amount),
      ]),
    ),
    csvRow([]),
    csvRow(["Koszty bezpośrednie"]),
    csvRow([
      "Opis kosztu",
      "Kraj",
      "Rodzaj kosztu",
      "Nr dokumentu",
      "Data dokumentu",
      "Koszyk VAT",
      "Kwota w walucie",
      "Waluta",
      "Kurs",
      "Kwota PLN",
    ]),
    ...event.costItems.map((item) =>
      csvRow([
        item.description,
        item.country ?? "",
        COST_TYPE_LABELS[item.costType],
        item.documentNumber ?? "",
        dateFormatter.format(item.documentDate),
        item.bucket === "EU" ? "UE (23%)" : "poza UE (0%)",
        formatPLN(item.amountForeign),
        item.currency,
        item.currency === "PLN" ? "" : item.exchangeRate,
        formatPLN(item.amount),
      ]),
    ),
    csvRow([]),
    csvRow(["Suma faktur sprzedaży", display.salePrice]),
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
      "Klienci",
      "Data",
      "Cena sprzedaży",
      "Suma kosztów",
      "Proporcja poza UE",
      "Marża netto",
      "VAT należny",
    ]),
  ];

  for (const event of events) {
    const salePrice = sumAmounts(event.saleInvoices.map((invoice) => invoice.amount));
    const display = toDisplay(calculateVatMargin({ salePrice, costItems: event.costItems }));
    const clients = [...new Set(event.saleInvoices.map((invoice) => invoice.client))].join(", ");
    lines.push(
      csvRow([
        event.name,
        clients,
        dateFormatter.format(event.eventDate),
        formatPLN(salePrice),
        display.totalCosts,
        display.nonEuProportionPct,
        display.totalNetMargin,
        display.vatDue,
      ]),
    );
  }

  return BOM + lines.join("");
}

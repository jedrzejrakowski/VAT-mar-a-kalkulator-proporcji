import { z } from "zod";
import { parseAmountInput } from "@/lib/vatMargin";

/** Tekst opcjonalny z formularza — FormData.get() może zwrócić null, normalizujemy do "". */
const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

/** Kwota z formularza (przecinek lub punkt) — walidowana i znormalizowana do stringa z punktem dziesiętnym. */
const decimalString = z.string().transform((value, ctx) => {
  const parsed = parseAmountInput(value);
  if (parsed === null) {
    ctx.addIssue({ code: "custom", message: "Nieprawidłowa kwota" });
    return z.NEVER;
  }
  return parsed.toString();
});

/** Kurs waluty — jak `decimalString`, ale musi być liczbą większą od zera. */
const positiveDecimalString = z.string().transform((value, ctx) => {
  const parsed = parseAmountInput(value);
  if (parsed === null || !parsed.isPositive()) {
    ctx.addIssue({ code: "custom", message: "Kurs musi być liczbą większą od zera" });
    return z.NEVER;
  }
  return parsed.toString();
});

export const saleInvoiceSchema = z.object({
  client: z.string().trim().min(1, "Klient jest wymagany"),
  invoiceNumber: optionalText,
  invoiceDate: z.string().min(1, "Data faktury jest wymagana"),
  amount: decimalString,
});

export const costItemSchema = z.object({
  description: z.string().trim().min(1, "Opis kosztu jest wymagany"),
  country: optionalText,
  bucket: z.enum(["EU", "NON_EU"]),
  costType: z.enum(["TRANSPORT", "ACCOMMODATION", "MEALS", "OTHER"]),
  documentNumber: optionalText,
  documentDate: z.string().min(1, "Data dokumentu jest wymagana"),
  currency: z.enum(["PLN", "EUR", "USD", "GBP", "CHF"]),
  amountForeign: decimalString,
  exchangeRate: positiveDecimalString,
  /** Data publikacji kursu NBP rzeczywiście użytego (informacyjnie) — pusty, gdy kurs wpisano ręcznie albo waluta to PLN. */
  rateDate: optionalText,
});

export const eventFormSchema = z.object({
  name: z.string().trim().min(1, "Nazwa imprezy jest wymagana"),
  eventDate: z.string().min(1, "Data imprezy jest wymagana"),
  notes: optionalText,
  saleInvoices: z.array(saleInvoiceSchema).min(1, "Dodaj co najmniej jedną fakturę sprzedaży"),
  costItems: z.array(costItemSchema),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;
export type CostItemValues = z.infer<typeof costItemSchema>;
export type SaleInvoiceValues = z.infer<typeof saleInvoiceSchema>;

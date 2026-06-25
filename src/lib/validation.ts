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

export const costItemSchema = z.object({
  description: z.string().trim().min(1, "Opis kosztu jest wymagany"),
  country: optionalText,
  bucket: z.enum(["EU", "NON_EU"]),
  amount: decimalString,
});

export const eventFormSchema = z.object({
  name: z.string().trim().min(1, "Nazwa imprezy jest wymagana"),
  client: optionalText,
  eventDate: z.string().min(1, "Data imprezy jest wymagana"),
  salePrice: decimalString,
  notes: optionalText,
  costItems: z.array(costItemSchema),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;
export type CostItemValues = z.infer<typeof costItemSchema>;

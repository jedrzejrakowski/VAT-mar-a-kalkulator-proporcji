"use server";

import Decimal from "decimal.js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { roundMoney } from "@/lib/vatMargin";
import { eventFormSchema, type CostItemValues, type SaleInvoiceValues } from "@/lib/validation";

export interface EventFormState {
  success: boolean;
  errors?: Record<string, string[] | undefined>;
}

function parseEventFormData(formData: FormData) {
  let costItems: unknown[] = [];
  let saleInvoices: unknown[] = [];
  try {
    costItems = JSON.parse((formData.get("costItemsJson") as string | null) ?? "[]");
  } catch {
    costItems = [];
  }
  try {
    saleInvoices = JSON.parse((formData.get("saleInvoicesJson") as string | null) ?? "[]");
  } catch {
    saleInvoices = [];
  }

  return eventFormSchema.safeParse({
    name: formData.get("name"),
    eventDate: formData.get("eventDate"),
    notes: formData.get("notes"),
    saleInvoices,
    costItems,
  });
}

function toSaleInvoiceCreateInput(items: SaleInvoiceValues[]) {
  return items.map((item) => ({
    client: item.client,
    invoiceNumber: item.invoiceNumber || null,
    invoiceDate: new Date(item.invoiceDate),
    amount: item.amount,
  }));
}

function toCostItemCreateInput(items: CostItemValues[]) {
  return items.map((item) => ({
    description: item.description,
    country: item.country || null,
    bucket: item.bucket,
    costType: item.costType,
    documentNumber: item.documentNumber || null,
    documentDate: new Date(item.documentDate),
    currency: item.currency,
    amountForeign: item.amountForeign,
    exchangeRate: item.exchangeRate,
    rateDate: item.rateDate ? new Date(item.rateDate) : null,
    amount: roundMoney(new Decimal(item.amountForeign).times(item.exchangeRate)).toString(),
  }));
}

export async function createEvent(_prevState: EventFormState, formData: FormData): Promise<EventFormState> {
  const parsed = parseEventFormData(formData);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  const event = await prisma.event.create({
    data: {
      name: data.name,
      eventDate: new Date(data.eventDate),
      notes: data.notes || null,
      saleInvoices: { create: toSaleInvoiceCreateInput(data.saleInvoices) },
      costItems: { create: toCostItemCreateInput(data.costItems) },
    },
  });

  revalidatePath("/dashboard");
  redirect(`/events/${event.id}`);
}

export async function updateEvent(
  eventId: string,
  _prevState: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  const parsed = parseEventFormData(formData);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  await prisma.$transaction([
    prisma.costItem.deleteMany({ where: { eventId } }),
    prisma.saleInvoice.deleteMany({ where: { eventId } }),
    prisma.event.update({
      where: { id: eventId },
      data: {
        name: data.name,
        eventDate: new Date(data.eventDate),
        notes: data.notes || null,
        saleInvoices: { create: toSaleInvoiceCreateInput(data.saleInvoices) },
        costItems: { create: toCostItemCreateInput(data.costItems) },
      },
    }),
  ]);

  revalidatePath("/dashboard");
  revalidatePath(`/events/${eventId}`);
  redirect(`/events/${eventId}`);
}

export async function deleteEvent(eventId: string): Promise<void> {
  await prisma.event.delete({ where: { id: eventId } });
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

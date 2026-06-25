"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { eventFormSchema, type CostItemValues } from "@/lib/validation";

export interface EventFormState {
  success: boolean;
  errors?: Record<string, string[] | undefined>;
}

function parseEventFormData(formData: FormData) {
  let costItems: unknown[] = [];
  try {
    costItems = JSON.parse((formData.get("costItemsJson") as string | null) ?? "[]");
  } catch {
    costItems = [];
  }

  return eventFormSchema.safeParse({
    name: formData.get("name"),
    client: formData.get("client"),
    eventDate: formData.get("eventDate"),
    salePrice: formData.get("salePrice"),
    notes: formData.get("notes"),
    costItems,
  });
}

function toCostItemCreateInput(items: CostItemValues[]) {
  return items.map((item) => ({
    description: item.description,
    country: item.country || null,
    bucket: item.bucket,
    amount: item.amount,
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
      client: data.client || null,
      eventDate: new Date(data.eventDate),
      salePrice: data.salePrice,
      notes: data.notes || null,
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
    prisma.event.update({
      where: { id: eventId },
      data: {
        name: data.name,
        client: data.client || null,
        eventDate: new Date(data.eventDate),
        salePrice: data.salePrice,
        notes: data.notes || null,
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

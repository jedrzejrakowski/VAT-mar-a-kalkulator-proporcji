import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventForm } from "@/components/EventForm";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, include: { costItems: true } });
  if (!event) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Edycja: {event.name}</h1>
      <EventForm
        mode="edit"
        eventId={event.id}
        initialData={{
          name: event.name,
          client: event.client ?? "",
          eventDate: event.eventDate.toISOString().slice(0, 10),
          salePrice: event.salePrice.toString(),
          notes: event.notes ?? "",
          costItems: event.costItems.map((item) => ({
            description: item.description,
            country: item.country ?? "",
            bucket: item.bucket,
            amount: item.amount.toString(),
          })),
        }}
      />
    </div>
  );
}

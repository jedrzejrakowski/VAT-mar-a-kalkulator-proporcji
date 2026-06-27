import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventForm } from "@/components/EventForm";

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { costItems: true, saleInvoices: true },
  });
  if (!event) notFound();

  return (
    <div className="space-y-3">
      <h1 className="border border-app-border bg-app-row-alt px-3 py-2 text-sm font-bold uppercase tracking-wide text-app-text">
        Edycja: {event.name}
      </h1>
      <EventForm
        mode="edit"
        eventId={event.id}
        initialData={{
          name: event.name,
          eventDate: toIsoDate(event.eventDate),
          notes: event.notes ?? "",
          saleInvoices: event.saleInvoices.map((invoice) => ({
            client: invoice.client,
            invoiceNumber: invoice.invoiceNumber ?? "",
            invoiceDate: toIsoDate(invoice.invoiceDate),
            amount: invoice.amount.toString(),
          })),
          costItems: event.costItems.map((item) => ({
            description: item.description,
            country: item.country ?? "",
            bucket: item.bucket,
            costType: item.costType,
            documentNumber: item.documentNumber ?? "",
            documentDate: toIsoDate(item.documentDate),
            currency: item.currency,
            amountForeign: item.amountForeign.toString(),
            exchangeRate: item.exchangeRate.toString(),
            rateDate: item.rateDate ? toIsoDate(item.rateDate) : "",
          })),
        }}
      />
    </div>
  );
}

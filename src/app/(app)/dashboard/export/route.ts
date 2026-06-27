import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildEventsListCsv } from "@/lib/csv";

export async function GET() {
  const events = await prisma.event.findMany({
    include: { costItems: true, saleInvoices: true },
    orderBy: { eventDate: "desc" },
  });

  const csv = buildEventsListCsv(
    events.map((event) => ({
      name: event.name,
      eventDate: event.eventDate,
      notes: event.notes,
      saleInvoices: event.saleInvoices.map((invoice) => ({
        client: invoice.client,
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: invoice.invoiceDate,
        amount: invoice.amount.toString(),
      })),
      costItems: event.costItems.map((item) => ({
        description: item.description,
        country: item.country,
        bucket: item.bucket,
        costType: item.costType,
        documentNumber: item.documentNumber,
        documentDate: item.documentDate,
        currency: item.currency,
        amountForeign: item.amountForeign.toString(),
        exchangeRate: item.exchangeRate.toString(),
        amount: item.amount.toString(),
      })),
    })),
  );

  const today = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="imprezy-eksport-${today}.csv"`,
    },
  });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildEventCsv } from "@/lib/csv";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { costItems: true, saleInvoices: true },
  });
  if (!event) {
    return new NextResponse("Nie znaleziono imprezy", { status: 404 });
  }

  const csv = buildEventCsv({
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
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="impreza-${event.id}.csv"`,
    },
  });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildEventCsv } from "@/lib/csv";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, include: { costItems: true } });
  if (!event) {
    return new NextResponse("Nie znaleziono imprezy", { status: 404 });
  }

  const csv = buildEventCsv({
    name: event.name,
    client: event.client,
    eventDate: event.eventDate,
    salePrice: event.salePrice.toString(),
    notes: event.notes,
    costItems: event.costItems.map((item) => ({
      description: item.description,
      country: item.country,
      bucket: item.bucket,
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

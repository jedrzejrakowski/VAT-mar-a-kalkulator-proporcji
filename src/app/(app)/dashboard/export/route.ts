import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildEventsListCsv } from "@/lib/csv";

export async function GET() {
  const events = await prisma.event.findMany({
    include: { costItems: true },
    orderBy: { eventDate: "desc" },
  });

  const csv = buildEventsListCsv(
    events.map((event) => ({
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

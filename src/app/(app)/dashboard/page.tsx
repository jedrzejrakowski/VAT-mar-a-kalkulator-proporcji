import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EventsTable } from "@/components/EventsTable";

export default async function DashboardPage() {
  const events = await prisma.event.findMany({
    include: { costItems: true },
    orderBy: { eventDate: "desc" },
  });

  const rows = events.map((event) => ({
    id: event.id,
    name: event.name,
    client: event.client,
    eventDate: event.eventDate,
    salePrice: event.salePrice.toString(),
    costItems: event.costItems.map((item) => ({
      amount: item.amount.toString(),
      bucket: item.bucket,
    })),
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Imprezy</h1>
        <div className="flex gap-2">
          <Link
            href="/dashboard/export"
            className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Eksport CSV
          </Link>
          <Link
            href="/events/new"
            className="rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white"
          >
            Nowa impreza
          </Link>
        </div>
      </div>
      <EventsTable events={rows} />
    </div>
  );
}

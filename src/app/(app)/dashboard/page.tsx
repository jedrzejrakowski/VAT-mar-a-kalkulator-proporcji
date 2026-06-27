import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EventsTable } from "@/components/EventsTable";
import { buttonPrimary, buttonSecondary } from "@/lib/ui";
import { DownloadIcon, PlusIcon } from "@/components/icons";

export default async function DashboardPage() {
  const events = await prisma.event.findMany({
    include: { costItems: true, saleInvoices: true },
    orderBy: { eventDate: "desc" },
  });

  const rows = events.map((event) => ({
    id: event.id,
    name: event.name,
    eventDate: event.eventDate,
    saleInvoices: event.saleInvoices.map((invoice) => ({
      client: invoice.client,
      amount: invoice.amount.toString(),
    })),
    costItems: event.costItems.map((item) => ({
      amount: item.amount.toString(),
      bucket: item.bucket,
    })),
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border border-app-border bg-app-row-alt px-3 py-2">
        <h1 className="text-sm font-bold uppercase tracking-wide text-app-text">Imprezy</h1>
        <div className="flex gap-2">
          <Link href="/dashboard/export" className={buttonSecondary}>
            <DownloadIcon />
            Eksport CSV
          </Link>
          <Link href="/events/new" className={buttonPrimary}>
            <PlusIcon />
            Nowa impreza
          </Link>
        </div>
      </div>
      <EventsTable events={rows} />
    </div>
  );
}

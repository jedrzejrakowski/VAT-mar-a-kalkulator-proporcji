import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { calculateVatMargin, formatPLN, toDisplay } from "@/lib/vatMargin";
import { MarginPreview } from "@/components/MarginPreview";
import { DeleteEventButton } from "@/components/DeleteEventButton";

const dateFormatter = new Intl.DateTimeFormat("pl-PL");

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, include: { costItems: true } });
  if (!event) notFound();

  const result = toDisplay(
    calculateVatMargin({
      salePrice: event.salePrice.toString(),
      costItems: event.costItems.map((item) => ({
        amount: item.amount.toString(),
        bucket: item.bucket,
      })),
    }),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">{event.name}</h1>
          {event.client && <p className="text-sm text-slate-500">Klient: {event.client}</p>}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/events/${event.id}/export`}
            className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Eksport CSV
          </Link>
          <Link
            href={`/events/${event.id}/edit`}
            className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            Edytuj
          </Link>
          <DeleteEventButton eventId={event.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-slate-500">Data imprezy</dt>
                <dd>{dateFormatter.format(event.eventDate)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Cena sprzedaży</dt>
                <dd>{formatPLN(event.salePrice.toString())} zł</dd>
              </div>
            </dl>
            {event.notes && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{event.notes}</p>}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Koszty bezpośrednie
            </h2>
            {event.costItems.length === 0 ? (
              <p className="text-sm text-slate-500">Brak pozycji kosztowych.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-1">Opis</th>
                    <th className="py-1">Kraj</th>
                    <th className="py-1">Koszyk</th>
                    <th className="py-1 text-right">Kwota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {event.costItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-1.5">{item.description}</td>
                      <td className="py-1.5">{item.country || "—"}</td>
                      <td className="py-1.5">{item.bucket === "EU" ? "UE (23%)" : "poza UE (0%)"}</td>
                      <td className="py-1.5 text-right">{formatPLN(item.amount.toString())} zł</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <MarginPreview result={result} />
        </div>
      </div>
    </div>
  );
}

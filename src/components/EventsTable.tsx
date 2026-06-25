import Link from "next/link";
import { calculateVatMargin, formatPLN, toDisplay, type CostBucket } from "@/lib/vatMargin";

export interface EventRow {
  id: string;
  name: string;
  client: string | null;
  eventDate: Date;
  salePrice: string;
  costItems: { amount: string; bucket: CostBucket }[];
}

const dateFormatter = new Intl.DateTimeFormat("pl-PL");

export function EventsTable({ events }: { events: EventRow[] }) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Brak rozliczonych imprez. Dodaj pierwszą, klikając „Nowa impreza”.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Nazwa</th>
            <th className="px-4 py-3">Klient</th>
            <th className="px-4 py-3">Data</th>
            <th className="px-4 py-3">Cena sprzedaży</th>
            <th className="px-4 py-3">Proporcja poza UE</th>
            <th className="px-4 py-3">Marża netto</th>
            <th className="px-4 py-3">VAT należny</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {events.map((event) => {
            const result = toDisplay(
              calculateVatMargin({ salePrice: event.salePrice, costItems: event.costItems }),
            );
            return (
              <tr key={event.id} className={result.isNegativeMargin ? "bg-red-50" : undefined}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  <Link href={`/events/${event.id}`} className="hover:underline">
                    {event.name}
                  </Link>
                  {result.isNegativeMargin && (
                    <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700">
                      strata
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">{event.client || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{dateFormatter.format(event.eventDate)}</td>
                <td className="px-4 py-3">{formatPLN(event.salePrice)} zł</td>
                <td className="px-4 py-3">{result.nonEuProportionPct}</td>
                <td className="px-4 py-3">{result.totalNetMargin} zł</td>
                <td className="px-4 py-3">{result.vatDue} zł</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

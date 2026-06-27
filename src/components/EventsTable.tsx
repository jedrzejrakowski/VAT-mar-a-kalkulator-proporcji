import Decimal from "decimal.js";
import Link from "next/link";
import { calculateVatMargin, formatPLN, toDisplay, type CostBucket } from "@/lib/vatMargin";
import { numeric, table, tableCell, tableHead, tableHeadCell, tableRowAlt } from "@/lib/ui";

export interface EventRow {
  id: string;
  name: string;
  eventDate: Date;
  saleInvoices: { client: string; amount: string }[];
  costItems: { amount: string; bucket: CostBucket }[];
}

const dateFormatter = new Intl.DateTimeFormat("pl-PL");

function sumAmounts(amounts: string[]): string {
  return amounts.reduce((sum, amount) => sum.plus(new Decimal(amount)), new Decimal(0)).toString();
}

export function EventsTable({ events }: { events: EventRow[] }) {
  if (events.length === 0) {
    return (
      <p className="border border-app-border bg-white px-3 py-2 text-sm text-app-text-muted">
        Brak rozliczonych imprez. Dodaj pierwszą, klikając „Nowa impreza”.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className={table}>
        <thead className={tableHead}>
          <tr>
            <th className={tableHeadCell}>Nazwa</th>
            <th className={tableHeadCell}>Klienci</th>
            <th className={tableHeadCell}>Data</th>
            <th className={`${tableHeadCell} text-right`}>Cena sprzedaży</th>
            <th className={`${tableHeadCell} text-right`}>Proporcja poza UE</th>
            <th className={`${tableHeadCell} text-right`}>Marża netto</th>
            <th className={`${tableHeadCell} text-right`}>VAT należny</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, index) => {
            const salePrice = sumAmounts(event.saleInvoices.map((invoice) => invoice.amount));
            const result = toDisplay(calculateVatMargin({ salePrice, costItems: event.costItems }));
            const clients = [...new Set(event.saleInvoices.map((invoice) => invoice.client))].join(", ");
            const rowClass = result.isNegativeMargin
              ? "bg-app-danger-bg"
              : index % 2 === 1
                ? tableRowAlt
                : undefined;
            return (
              <tr key={event.id} className={rowClass}>
                <td className={`${tableCell} font-semibold text-app-text`}>
                  <Link href={`/events/${event.id}`} className="hover:underline">
                    {event.name}
                  </Link>
                  {result.isNegativeMargin && (
                    <span className="ml-2 border border-app-danger px-1 py-0.5 text-[10px] font-bold uppercase text-app-danger">
                      strata
                    </span>
                  )}
                </td>
                <td className={`${tableCell} text-app-text-muted`}>{clients || "—"}</td>
                <td className={`${tableCell} text-app-text-muted`}>{dateFormatter.format(event.eventDate)}</td>
                <td className={`${tableCell} ${numeric}`}>{formatPLN(salePrice)} zł</td>
                <td className={`${tableCell} ${numeric}`}>{result.nonEuProportionPct}</td>
                <td className={`${tableCell} ${numeric}`}>{result.totalNetMargin} zł</td>
                <td className={`${tableCell} ${numeric}`}>{result.vatDue} zł</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

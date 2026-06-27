import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { calculateVatMargin, formatPLN, toDisplay } from "@/lib/vatMargin";
import { COST_TYPE_LABELS } from "@/lib/costTypes";
import { MarginPreview } from "@/components/MarginPreview";
import { DeleteEventButton } from "@/components/DeleteEventButton";
import {
  buttonSecondary,
  numeric,
  panel,
  panelBody,
  panelHeader,
  table,
  tableCell,
  tableHead,
  tableHeadCell,
  tableRowAlt,
} from "@/lib/ui";
import { DownloadIcon, EditIcon } from "@/components/icons";

const dateFormatter = new Intl.DateTimeFormat("pl-PL");

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { costItems: true, saleInvoices: true },
  });
  if (!event) notFound();

  const salePrice = event.saleInvoices
    .reduce((sum, invoice) => sum + invoice.amount.toNumber(), 0)
    .toString();

  const result = toDisplay(
    calculateVatMargin({
      salePrice,
      costItems: event.costItems.map((item) => ({
        amount: item.amount.toString(),
        bucket: item.bucket,
      })),
    }),
  );

  const clients = [...new Set(event.saleInvoices.map((invoice) => invoice.client))].join(", ");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-app-border bg-app-row-alt px-3 py-2">
        <div>
          <h1 className="text-sm font-bold uppercase tracking-wide text-app-text">{event.name}</h1>
          {clients && <p className="text-xs text-app-text-muted">Klienci: {clients}</p>}
        </div>
        <div className="flex gap-2">
          <Link href={`/events/${event.id}/export`} className={buttonSecondary}>
            <DownloadIcon />
            Eksport CSV
          </Link>
          <Link href={`/events/${event.id}/edit`} className={buttonSecondary}>
            <EditIcon />
            Edytuj
          </Link>
          <DeleteEventButton eventId={event.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className={panel}>
            <div className={panelHeader}>Dane podstawowe</div>
            <div className={panelBody}>
              <dl className="text-sm">
                <dt className="text-xs text-app-text-muted">Data imprezy</dt>
                <dd>{dateFormatter.format(event.eventDate)}</dd>
              </dl>
              {event.notes && (
                <p className="mt-3 whitespace-pre-wrap text-sm text-app-text-muted">{event.notes}</p>
              )}
            </div>
          </div>

          <div className={panel}>
            <div className={panelHeader}>Faktury sprzedaży</div>
            <div className={panelBody}>
              {event.saleInvoices.length === 0 ? (
                <p className="text-sm text-app-text-muted">Brak faktur sprzedaży.</p>
              ) : (
                <table className={table}>
                  <thead className={tableHead}>
                    <tr>
                      <th className={tableHeadCell}>Klient</th>
                      <th className={tableHeadCell}>Nr faktury</th>
                      <th className={tableHeadCell}>Data</th>
                      <th className={`${tableHeadCell} text-right`}>Kwota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.saleInvoices.map((invoice, index) => (
                      <tr key={invoice.id} className={index % 2 === 1 ? tableRowAlt : undefined}>
                        <td className={tableCell}>{invoice.client}</td>
                        <td className={tableCell}>{invoice.invoiceNumber || "—"}</td>
                        <td className={tableCell}>{dateFormatter.format(invoice.invoiceDate)}</td>
                        <td className={`${tableCell} ${numeric}`}>
                          {formatPLN(invoice.amount.toString())} zł
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className={panel}>
            <div className={panelHeader}>Koszty bezpośrednie</div>
            <div className={panelBody}>
              {event.costItems.length === 0 ? (
                <p className="text-sm text-app-text-muted">Brak pozycji kosztowych.</p>
              ) : (
                <table className={table}>
                  <thead className={tableHead}>
                    <tr>
                      <th className={tableHeadCell}>Opis</th>
                      <th className={tableHeadCell}>Rodzaj</th>
                      <th className={tableHeadCell}>Nr dokumentu</th>
                      <th className={tableHeadCell}>Data</th>
                      <th className={tableHeadCell}>Koszyk</th>
                      <th className={`${tableHeadCell} text-right`}>Kwota w walucie</th>
                      <th className={`${tableHeadCell} text-right`}>Kurs</th>
                      <th className={`${tableHeadCell} text-right`}>Kwota PLN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.costItems.map((item, index) => (
                      <tr key={item.id} className={index % 2 === 1 ? tableRowAlt : undefined}>
                        <td className={tableCell}>
                          {item.description}
                          {item.country && <span className="text-app-text-muted"> ({item.country})</span>}
                        </td>
                        <td className={tableCell}>{COST_TYPE_LABELS[item.costType]}</td>
                        <td className={tableCell}>{item.documentNumber || "—"}</td>
                        <td className={tableCell}>{dateFormatter.format(item.documentDate)}</td>
                        <td className={tableCell}>{item.bucket === "EU" ? "UE (23%)" : "poza UE (0%)"}</td>
                        <td className={`${tableCell} ${numeric}`}>
                          {formatPLN(item.amountForeign.toString())} {item.currency}
                        </td>
                        <td className={`${tableCell} ${numeric}`}>
                          {item.currency === "PLN" ? "—" : item.exchangeRate.toFixed(4).replace(".", ",")}
                        </td>
                        <td className={`${tableCell} ${numeric}`}>{formatPLN(item.amount.toString())} zł</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <MarginPreview result={result} />
        </div>
      </div>
    </div>
  );
}

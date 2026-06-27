"use client";

import { label } from "@/lib/ui";
import { TrashIcon } from "./icons";

export interface SaleInvoiceRowState {
  key: string;
  client: string;
  invoiceNumber: string;
  invoiceDate: string;
  amount: string;
}

const rowInputClass =
  "mt-0.5 w-full border border-app-border bg-white px-2 py-1 text-sm text-app-text focus:border-app-accent focus:outline-none focus:ring-1 focus:ring-app-accent";

export function SaleInvoiceRow({
  row,
  onChange,
  onRemove,
}: {
  row: SaleInvoiceRowState;
  onChange: (patch: Partial<SaleInvoiceRowState>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 border border-app-border-light bg-app-row-alt p-2 sm:grid-cols-[1.5fr_1fr_1fr_1fr_auto] sm:items-end">
      <div>
        <label className={label}>Klient</label>
        <input
          value={row.client}
          onChange={(e) => onChange({ client: e.target.value })}
          className={rowInputClass}
          placeholder="np. Jan Kowalski"
        />
      </div>
      <div>
        <label className={label}>Nr faktury</label>
        <input
          value={row.invoiceNumber}
          onChange={(e) => onChange({ invoiceNumber: e.target.value })}
          className={rowInputClass}
          placeholder="np. FV/2026/07/01"
        />
      </div>
      <div>
        <label className={label}>Data faktury</label>
        <input
          type="date"
          value={row.invoiceDate}
          onChange={(e) => onChange({ invoiceDate: e.target.value })}
          className={rowInputClass}
        />
      </div>
      <div>
        <label className={label}>Kwota (brutto)</label>
        <input
          value={row.amount}
          onChange={(e) => onChange({ amount: e.target.value })}
          inputMode="decimal"
          placeholder="0,00"
          className={`${rowInputClass} text-right font-mono tabular-nums`}
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="inline-flex items-center gap-1 border border-app-danger px-2 py-1 text-xs font-bold text-app-danger hover:bg-app-danger-bg"
      >
        <TrashIcon />
      </button>
    </div>
  );
}

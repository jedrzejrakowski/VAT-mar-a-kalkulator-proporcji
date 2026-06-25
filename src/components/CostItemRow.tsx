"use client";

import type { CostBucket } from "@/lib/vatMargin";

export interface CostItemRowState {
  key: string;
  description: string;
  country: string;
  bucket: CostBucket;
  amount: string;
}

const rowInputClass =
  "mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400";

export function CostItemRow({
  row,
  onChange,
  onRemove,
}: {
  row: CostItemRowState;
  onChange: (patch: Partial<CostItemRowState>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 rounded border border-slate-100 p-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end">
      <div>
        <label className="block text-xs text-slate-500">Opis</label>
        <input
          value={row.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className={rowInputClass}
          placeholder="np. hotel w Tajlandii"
        />
      </div>
      <div>
        <label className="block text-xs text-slate-500">Kraj (opcjonalnie)</label>
        <input
          value={row.country}
          onChange={(e) => onChange({ country: e.target.value })}
          className={rowInputClass}
        />
      </div>
      <div>
        <label className="block text-xs text-slate-500">Koszyk VAT</label>
        <select
          value={row.bucket}
          onChange={(e) => onChange({ bucket: e.target.value as CostBucket })}
          className={rowInputClass}
        >
          <option value="EU">UE (23%)</option>
          <option value="NON_EU">poza UE (0%)</option>
        </select>
      </div>
      <div>
        <label className="block text-xs text-slate-500">Kwota</label>
        <input
          value={row.amount}
          onChange={(e) => onChange({ amount: e.target.value })}
          inputMode="decimal"
          placeholder="0,00"
          className={rowInputClass}
        />
      </div>
      <button type="button" onClick={onRemove} className="text-xs font-medium text-red-600 hover:underline">
        Usuń
      </button>
    </div>
  );
}

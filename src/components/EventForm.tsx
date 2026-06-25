"use client";

import { useActionState, useMemo, useRef, useState } from "react";
import { createEvent, updateEvent, type EventFormState } from "@/actions/events";
import { calculateVatMargin, parseAmountInput, toDisplay, type CostBucket } from "@/lib/vatMargin";
import { CostItemRow, type CostItemRowState } from "./CostItemRow";
import { MarginPreview } from "./MarginPreview";

const initialState: EventFormState = { success: false };

const inputClass =
  "mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400";
const secondaryButtonClass =
  "rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100";

function safeAmount(raw: string): string {
  return parseAmountInput(raw)?.toString() ?? "0";
}

export interface EventFormInitialData {
  name: string;
  client: string;
  eventDate: string;
  salePrice: string;
  notes: string;
  costItems: { description: string; country: string; bucket: CostBucket; amount: string }[];
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function EventForm({
  mode,
  eventId,
  initialData,
}: {
  mode: "create" | "edit";
  eventId?: string;
  initialData?: EventFormInitialData;
}) {
  const action = mode === "edit" ? updateEvent.bind(null, eventId!) : createEvent;
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [name, setName] = useState(initialData?.name ?? "");
  const [client, setClient] = useState(initialData?.client ?? "");
  const [eventDate, setEventDate] = useState(initialData?.eventDate ?? "");
  const [salePrice, setSalePrice] = useState(initialData?.salePrice ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");

  const [rows, setRows] = useState<CostItemRowState[]>(() =>
    (initialData?.costItems ?? []).map((item, index) => ({ key: `init-${index}`, ...item })),
  );
  const nextNewRowId = useRef(0);

  function addRow(bucket: CostBucket) {
    setRows((prev) => [
      ...prev,
      { key: `new-${nextNewRowId.current++}`, description: "", country: "", bucket, amount: "" },
    ]);
  }

  function removeRow(key: string) {
    setRows((prev) => prev.filter((row) => row.key !== key));
  }

  function updateRow(key: string, patch: Partial<CostItemRowState>) {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  const result = useMemo(
    () =>
      calculateVatMargin({
        salePrice: safeAmount(salePrice),
        costItems: rows.map((row) => ({ amount: safeAmount(row.amount), bucket: row.bucket })),
      }),
    [salePrice, rows],
  );

  const costItemsPayload = rows.map((row) => ({
    description: row.description,
    country: row.country,
    bucket: row.bucket,
    amount: row.amount,
  }));

  return (
    <form action={formAction} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <input type="hidden" name="costItemsJson" value={JSON.stringify(costItemsPayload)} />

      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nazwa imprezy" error={state.errors?.name?.[0]}>
              <input
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={inputClass}
              />
            </Field>
            <Field label="Klient" error={state.errors?.client?.[0]}>
              <input
                name="client"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Data imprezy" error={state.errors?.eventDate?.[0]}>
              <input
                type="date"
                name="eventDate"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
                className={inputClass}
              />
            </Field>
            <Field label="Cena sprzedaży (brutto)" error={state.errors?.salePrice?.[0]}>
              <input
                name="salePrice"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                required
                inputMode="decimal"
                placeholder="np. 10000,00"
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Notatki" error={state.errors?.notes?.[0]} className="mt-4">
            <textarea
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Koszty bezpośrednie
            </h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => addRow("EU")} className={secondaryButtonClass}>
                + Koszt w UE
              </button>
              <button type="button" onClick={() => addRow("NON_EU")} className={secondaryButtonClass}>
                + Koszt poza UE
              </button>
            </div>
          </div>

          {rows.length === 0 && (
            <p className="text-sm text-slate-500">Brak pozycji — dodaj co najmniej jeden koszt.</p>
          )}

          <div className="space-y-2">
            {rows.map((row) => (
              <CostItemRow
                key={row.key}
                row={row}
                onChange={(patch) => updateRow(row.key, patch)}
                onRemove={() => removeRow(row.key)}
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {isPending ? "Zapisywanie…" : mode === "create" ? "Zapisz imprezę" : "Zapisz zmiany"}
        </button>
      </div>

      <div className="lg:col-span-1">
        <MarginPreview result={toDisplay(result)} />
      </div>
    </form>
  );
}

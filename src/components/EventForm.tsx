"use client";

import Decimal from "decimal.js";
import { useActionState, useMemo, useRef, useState } from "react";
import { createEvent, updateEvent, type EventFormState } from "@/actions/events";
import { calculateVatMargin, parseAmountInput, toDisplay } from "@/lib/vatMargin";
import { buttonPrimary, buttonSecondary, errorText, input, label, panel, panelBody, panelHeader } from "@/lib/ui";
import type { CostCurrency, CostType } from "@/lib/costTypes";
import { CostItemRow, type CostItemRowState } from "./CostItemRow";
import { SaleInvoiceRow, type SaleInvoiceRowState } from "./SaleInvoiceRow";
import { MarginPreview } from "./MarginPreview";

const initialState: EventFormState = { success: false };

function rowAmountPln(row: CostItemRowState): string {
  const foreign = parseAmountInput(row.amountForeign);
  const rate = parseAmountInput(row.exchangeRate);
  if (!foreign || !rate) return "0";
  return foreign.times(rate).toString();
}

export interface EventFormInitialData {
  name: string;
  eventDate: string;
  notes: string;
  saleInvoices: { client: string; invoiceNumber: string; invoiceDate: string; amount: string }[];
  costItems: {
    description: string;
    country: string;
    bucket: CostItemRowState["bucket"];
    costType: CostType;
    documentNumber: string;
    documentDate: string;
    currency: CostCurrency;
    amountForeign: string;
    exchangeRate: string;
    rateDate: string;
  }[];
}

function Field({
  fieldLabel,
  error,
  children,
  className,
}: {
  fieldLabel: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className={label}>{fieldLabel}</label>
      {children}
      {error && <p className={errorText}>{error}</p>}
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
  const [eventDate, setEventDate] = useState(initialData?.eventDate ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");

  const [invoiceRows, setInvoiceRows] = useState<SaleInvoiceRowState[]>(() =>
    (initialData?.saleInvoices ?? []).map((item, index) => ({ key: `init-inv-${index}`, ...item })),
  );
  const nextNewInvoiceRowId = useRef(0);

  const [rows, setRows] = useState<CostItemRowState[]>(() =>
    (initialData?.costItems ?? []).map((item, index) => ({ key: `init-${index}`, ...item })),
  );
  const nextNewRowId = useRef(0);

  function addInvoiceRow() {
    setInvoiceRows((prev) => [
      ...prev,
      {
        key: `new-inv-${nextNewInvoiceRowId.current++}`,
        client: "",
        invoiceNumber: "",
        invoiceDate: eventDate,
        amount: "",
      },
    ]);
  }

  function removeInvoiceRow(key: string) {
    setInvoiceRows((prev) => prev.filter((row) => row.key !== key));
  }

  function updateInvoiceRow(key: string, patch: Partial<SaleInvoiceRowState>) {
    setInvoiceRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function addRow(bucket: CostItemRowState["bucket"]) {
    setRows((prev) => [
      ...prev,
      {
        key: `new-${nextNewRowId.current++}`,
        description: "",
        country: "",
        bucket,
        costType: "OTHER",
        documentNumber: "",
        documentDate: eventDate,
        currency: "PLN",
        amountForeign: "",
        exchangeRate: "1",
        rateDate: "",
      },
    ]);
  }

  function removeRow(key: string) {
    setRows((prev) => prev.filter((row) => row.key !== key));
  }

  function updateRow(key: string, patch: Partial<CostItemRowState>) {
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  const result = useMemo(() => {
    const totalSalePrice = invoiceRows
      .reduce((sum, invoice) => sum.plus(parseAmountInput(invoice.amount) ?? new Decimal(0)), new Decimal(0))
      .toString();
    return calculateVatMargin({
      salePrice: totalSalePrice,
      costItems: rows.map((row) => ({ amount: rowAmountPln(row), bucket: row.bucket })),
    });
  }, [invoiceRows, rows]);

  const saleInvoicesPayload = invoiceRows.map((row) => ({
    client: row.client,
    invoiceNumber: row.invoiceNumber,
    invoiceDate: row.invoiceDate,
    amount: row.amount,
  }));

  const costItemsPayload = rows.map((row) => ({
    description: row.description,
    country: row.country,
    bucket: row.bucket,
    costType: row.costType,
    documentNumber: row.documentNumber,
    documentDate: row.documentDate,
    currency: row.currency,
    amountForeign: row.amountForeign,
    exchangeRate: row.exchangeRate,
    rateDate: row.rateDate,
  }));

  return (
    <form action={formAction} className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <input type="hidden" name="saleInvoicesJson" value={JSON.stringify(saleInvoicesPayload)} />
      <input type="hidden" name="costItemsJson" value={JSON.stringify(costItemsPayload)} />

      <div className="space-y-3 lg:col-span-2">
        <div className={panel}>
          <div className={panelHeader}>Dane podstawowe</div>
          <div className={panelBody}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field fieldLabel="Nazwa imprezy" error={state.errors?.name?.[0]}>
                <input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className={input}
                />
              </Field>
              <Field fieldLabel="Data imprezy" error={state.errors?.eventDate?.[0]}>
                <input
                  type="date"
                  name="eventDate"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className={input}
                />
              </Field>
            </div>
            <Field fieldLabel="Notatki" error={state.errors?.notes?.[0]} className="mt-3">
              <textarea
                name="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className={input}
              />
            </Field>
          </div>
        </div>

        <div className={panel}>
          <div className={`${panelHeader} flex items-center justify-between`}>
            <span>Faktury sprzedaży</span>
            <button type="button" onClick={addInvoiceRow} className={buttonSecondary}>
              + Faktura sprzedaży
            </button>
          </div>
          <div className={panelBody}>
            {invoiceRows.length === 0 && (
              <p className="text-sm text-app-text-muted">Brak faktur — dodaj co najmniej jedną.</p>
            )}
            <div className="space-y-2">
              {invoiceRows.map((row) => (
                <SaleInvoiceRow
                  key={row.key}
                  row={row}
                  onChange={(patch) => updateInvoiceRow(row.key, patch)}
                  onRemove={() => removeInvoiceRow(row.key)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={panel}>
          <div className={`${panelHeader} flex items-center justify-between`}>
            <span>Koszty bezpośrednie</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => addRow("EU")} className={buttonSecondary}>
                + Koszt w UE
              </button>
              <button type="button" onClick={() => addRow("NON_EU")} className={buttonSecondary}>
                + Koszt poza UE
              </button>
            </div>
          </div>
          <div className={panelBody}>
            {rows.length === 0 && (
              <p className="text-sm text-app-text-muted">Brak pozycji — dodaj co najmniej jeden koszt.</p>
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
        </div>

        <button type="submit" disabled={isPending} className={buttonPrimary}>
          {isPending ? "Zapisywanie…" : mode === "create" ? "Zapisz imprezę" : "Zapisz zmiany"}
        </button>
      </div>

      <div className="lg:col-span-1">
        <MarginPreview result={toDisplay(result)} />
      </div>
    </form>
  );
}

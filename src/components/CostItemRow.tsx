"use client";

import { useEffect, useRef, useState } from "react";
import type { CostBucket } from "@/lib/vatMargin";
import { formatPLN, parseAmountInput } from "@/lib/vatMargin";
import { COST_TYPE_OPTIONS, CURRENCY_OPTIONS, type CostCurrency, type CostType } from "@/lib/costTypes";
import { label } from "@/lib/ui";
import { TrashIcon } from "./icons";

export interface CostItemRowState {
  key: string;
  description: string;
  country: string;
  bucket: CostBucket;
  costType: CostType;
  documentNumber: string;
  documentDate: string;
  currency: CostCurrency;
  amountForeign: string;
  exchangeRate: string;
  rateDate: string;
}

const rowInputClass =
  "mt-0.5 w-full border border-app-border bg-white px-2 py-1 text-sm text-app-text focus:border-app-accent focus:outline-none focus:ring-1 focus:ring-app-accent";

function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
}

export function CostItemRow({
  row,
  onChange,
  onRemove,
}: {
  row: CostItemRowState;
  onChange: (patch: Partial<CostItemRowState>) => void;
  onRemove: () => void;
}) {
  const isForeign = row.currency !== "PLN";
  const [rateStatus, setRateStatus] = useState<"idle" | "loading" | "error">("idle");
  const requestId = useRef(0);

  useEffect(() => {
    if (!isForeign || !row.documentDate) {
      return;
    }
    const currentRequest = ++requestId.current;
    const timeout = setTimeout(() => {
      setRateStatus("loading");
      fetch(`/api/nbp-rate?currency=${row.currency}&date=${row.documentDate}`)
        .then(async (res) => {
          if (requestId.current !== currentRequest) return;
          if (!res.ok) {
            setRateStatus("error");
            return;
          }
          const data = (await res.json()) as { rate: string; rateDate: string };
          onChange({ exchangeRate: data.rate, rateDate: data.rateDate });
          setRateStatus("idle");
        })
        .catch(() => {
          if (requestId.current === currentRequest) setRateStatus("error");
        });
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.currency, row.documentDate, isForeign]);

  function handleCurrencyChange(currency: CostCurrency) {
    onChange(currency === "PLN" ? { currency, exchangeRate: "1", rateDate: "" } : { currency });
  }

  const foreignAmount = parseAmountInput(row.amountForeign);
  const rate = parseAmountInput(row.exchangeRate);
  const amountPlnDisplay = foreignAmount && rate ? formatPLN(foreignAmount.times(rate)) : "";

  return (
    <div className="space-y-2 border border-app-border-light bg-app-row-alt p-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end">
        <div>
          <label className={label}>Opis</label>
          <input
            value={row.description}
            onChange={(e) => onChange({ description: e.target.value })}
            className={rowInputClass}
            placeholder="np. hotel w Tajlandii"
          />
        </div>
        <div>
          <label className={label}>Kraj (opcjonalnie)</label>
          <input
            value={row.country}
            onChange={(e) => onChange({ country: e.target.value })}
            className={rowInputClass}
          />
        </div>
        <div>
          <label className={label}>Rodzaj kosztu</label>
          <select
            value={row.costType}
            onChange={(e) => onChange({ costType: e.target.value as CostType })}
            className={rowInputClass}
          >
            {COST_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Koszyk VAT</label>
          <select
            value={row.bucket}
            onChange={(e) => onChange({ bucket: e.target.value as CostBucket })}
            className={rowInputClass}
          >
            <option value="EU">UE (23%)</option>
            <option value="NON_EU">poza UE (0%)</option>
          </select>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-1 border border-app-danger px-2 py-1 text-xs font-bold text-app-danger hover:bg-app-danger-bg"
        >
          <TrashIcon />
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[140px] flex-1">
          <label className={label}>Nr dokumentu</label>
          <input
            value={row.documentNumber}
            onChange={(e) => onChange({ documentNumber: e.target.value })}
            className={rowInputClass}
          />
        </div>
        <div className="w-36">
          <label className={label}>Data dokumentu</label>
          <input
            type="date"
            value={row.documentDate}
            onChange={(e) => onChange({ documentDate: e.target.value })}
            className={rowInputClass}
          />
        </div>
        <div className="w-24">
          <label className={label}>Waluta</label>
          <select
            value={row.currency}
            onChange={(e) => handleCurrencyChange(e.target.value as CostCurrency)}
            className={rowInputClass}
          >
            {CURRENCY_OPTIONS.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>
        <div className="w-32">
          <label className={label}>{isForeign ? "Kwota w walucie" : "Kwota"}</label>
          <input
            value={row.amountForeign}
            onChange={(e) => onChange({ amountForeign: e.target.value })}
            inputMode="decimal"
            placeholder="0,00"
            className={`${rowInputClass} text-right font-mono tabular-nums`}
          />
        </div>
        {isForeign && (
          <>
            <div className="w-28">
              <label className={label}>
                Kurs NBP
                {rateStatus === "loading" && " (ładowanie…)"}
                {rateStatus === "error" && " (wpisz ręcznie)"}
              </label>
              <input
                value={row.exchangeRate}
                onChange={(e) => onChange({ exchangeRate: e.target.value })}
                inputMode="decimal"
                className={`${rowInputClass} text-right font-mono tabular-nums`}
              />
              {row.rateDate && (
                <p className="mt-0.5 text-[10px] text-app-text-muted">kurs z {formatIsoDate(row.rateDate)}</p>
              )}
            </div>
            <div className="w-32">
              <label className={label}>Kwota w PLN</label>
              <input
                value={amountPlnDisplay}
                readOnly
                tabIndex={-1}
                className={`${rowInputClass} bg-app-row-alt text-right font-mono tabular-nums text-app-text-muted`}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

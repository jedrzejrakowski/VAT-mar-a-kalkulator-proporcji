import type { VatMarginDisplay } from "@/lib/vatMargin";

function Row({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className={emphasis ? "font-medium text-slate-900" : "text-slate-600"}>{label}</span>
      <span className={emphasis ? "font-semibold text-slate-900" : "text-slate-900"}>{value} zł</span>
    </div>
  );
}

export function MarginPreview({ result }: { result: VatMarginDisplay }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Rozliczenie VAT marża
      </h2>

      {result.isNegativeMargin && (
        <p className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Marża ujemna — taka pozycja może wymagać innych zasad rozliczenia. Skonsultuj z księgowością
          przed złożeniem deklaracji.
        </p>
      )}

      <div className="divide-y divide-slate-100">
        <Row label="Suma kosztów bezpośrednich" value={result.totalCosts} />
        <Row label="— w tym poza UE" value={result.nonEuCosts} />
        <Row label="— w tym UE" value={result.euCosts} />
        <Row label="Marża brutto" value={result.grossMargin} emphasis />
        <Row label={`Proporcja poza UE (${result.nonEuProportionPct})`} value={result.nonEuMargin} />
        <Row label="Marża UE brutto" value={result.euMarginGross} />
        <Row label="VAT należny (23%)" value={result.vatDue} />
        <Row label="Marża UE netto" value={result.euMarginNet} />
        <Row label="Łączna marża netto" value={result.totalNetMargin} emphasis />
      </div>
    </div>
  );
}

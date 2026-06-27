import type { VatMarginDisplay } from "@/lib/vatMargin";
import { numeric, panel, panelBody, panelHeader } from "@/lib/ui";

function Row({ label: rowLabel, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-app-border-light py-1 last:border-b-0">
      <span className={emphasis ? "font-semibold text-app-text" : "text-app-text-muted"}>{rowLabel}</span>
      <span className={`${numeric} ${emphasis ? "font-semibold text-app-text" : "text-app-text"}`}>
        {value} zł
      </span>
    </div>
  );
}

export function MarginPreview({ result }: { result: VatMarginDisplay }) {
  return (
    <div className={panel}>
      <div className={panelHeader}>Rozliczenie VAT marża</div>
      <div className={panelBody}>
        {result.isNegativeMargin && (
          <p className="mb-3 border border-app-danger bg-app-danger-bg px-3 py-2 text-sm text-app-danger">
            Marża ujemna — taka pozycja może wymagać innych zasad rozliczenia. Skonsultuj z księgowością
            przed złożeniem deklaracji.
          </p>
        )}

        <div>
          <Row label="Suma faktur sprzedaży" value={result.salePrice} emphasis />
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
    </div>
  );
}

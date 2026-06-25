import { describe, expect, it } from "vitest";
import { calculateVatMargin, parseAmountInput, type VatMarginResult } from "./vatMargin";

/** Suma kontrolna: części marży muszą się sumować dokładnie do marży brutto. */
function expectChecksum(result: VatMarginResult) {
  const sum = result.nonEuMargin.plus(result.euMarginNet).plus(result.vatDue);
  expect(sum.toFixed(2)).toBe(result.grossMargin.toFixed(2));
}

describe("calculateVatMargin", () => {
  it("liczy poprawnie marżę mieszaną UE/poza UE (przypadek podstawowy)", () => {
    const result = calculateVatMargin({
      salePrice: "10000",
      costItems: [
        { amount: "4000", bucket: "EU" },
        { amount: "2000", bucket: "NON_EU" },
      ],
    });

    expect(result.totalCosts.toFixed(2)).toBe("6000.00");
    expect(result.grossMargin.toFixed(2)).toBe("4000.00");
    expect(result.nonEuMargin.toFixed(2)).toBe("1333.33");
    expect(result.euMarginGross.toFixed(2)).toBe("2666.67");
    expect(result.vatDue.toFixed(2)).toBe("498.65");
    expect(result.euMarginNet.toFixed(2)).toBe("2168.02");
    expect(result.totalNetMargin.toFixed(2)).toBe("3501.35");
    expect(result.isNegativeMargin).toBe(false);
    expectChecksum(result);
  });

  it("100% kosztów poza UE -> cała marża przy stawce 0%, VAT = 0", () => {
    const result = calculateVatMargin({
      salePrice: "5000",
      costItems: [{ amount: "1000", bucket: "NON_EU" }],
    });

    expect(result.nonEuProportion.toFixed(4)).toBe("1.0000");
    expect(result.nonEuMargin.toFixed(2)).toBe("4000.00");
    expect(result.euMarginGross.toFixed(2)).toBe("0.00");
    expect(result.vatDue.toFixed(2)).toBe("0.00");
    expect(result.totalNetMargin.toFixed(2)).toBe("4000.00");
    expectChecksum(result);
  });

  it("100% kosztów w UE -> cała marża opodatkowana 23%", () => {
    const result = calculateVatMargin({
      salePrice: "5000",
      costItems: [{ amount: "1000", bucket: "EU" }],
    });

    expect(result.nonEuProportion.toFixed(4)).toBe("0.0000");
    expect(result.nonEuMargin.toFixed(2)).toBe("0.00");
    expect(result.euMarginGross.toFixed(2)).toBe("4000.00");
    expect(result.vatDue.toFixed(2)).toBe("747.97");
    expect(result.euMarginNet.toFixed(2)).toBe("3252.03");
    expect(result.totalNetMargin.toFixed(2)).toBe("3252.03");
    expectChecksum(result);
  });

  it("edge case: brak kosztów bezpośrednich -> proporcja 0, brak dzielenia przez zero", () => {
    const result = calculateVatMargin({ salePrice: "3000", costItems: [] });

    expect(result.totalCosts.toFixed(2)).toBe("0.00");
    expect(result.nonEuProportion.toFixed(4)).toBe("0.0000");
    expect(result.nonEuMargin.toFixed(2)).toBe("0.00");
    expect(result.euMarginGross.toFixed(2)).toBe("3000.00");
    expect(result.vatDue.toFixed(2)).toBe("560.98");
    expect(result.totalNetMargin.toFixed(2)).toBe("2439.02");
    expectChecksum(result);
  });

  it("edge case: marża ujemna (strata) -> wzór liczy się dosłownie, VAT nie jest zerowany", () => {
    const result = calculateVatMargin({
      salePrice: "1000",
      costItems: [
        { amount: "800", bucket: "EU" },
        { amount: "500", bucket: "NON_EU" },
      ],
    });

    expect(result.isNegativeMargin).toBe(true);
    expect(result.grossMargin.toFixed(2)).toBe("-300.00");
    expect(result.nonEuMargin.toFixed(2)).toBe("-115.38");
    expect(result.euMarginGross.toFixed(2)).toBe("-184.62");
    // Kluczowa asercja regresji: VAT przy stracie NIE jest clampowany do zera.
    expect(result.vatDue.toFixed(2)).toBe("-34.52");
    expect(result.vatDue.isNegative()).toBe(true);
    expect(result.totalNetMargin.toFixed(2)).toBe("-265.48");
    expectChecksum(result);
  });

  it("suma kontrolna trzyma się dla różnych zestawów danych (brak błędu zaokrąglenia 0,01 zł)", () => {
    const scenarios = [
      { salePrice: "12345.67", costItems: [{ amount: "3333.33", bucket: "EU" as const }, { amount: "1111.11", bucket: "NON_EU" as const }] },
      { salePrice: "999.99", costItems: [{ amount: "100", bucket: "NON_EU" as const }, { amount: "200", bucket: "NON_EU" as const }, { amount: "50", bucket: "EU" as const }] },
      { salePrice: "1", costItems: [{ amount: "0.01", bucket: "EU" as const }] },
    ];

    for (const scenario of scenarios) {
      expectChecksum(calculateVatMargin(scenario));
    }
  });
});

describe("parseAmountInput", () => {
  it("parsuje liczby z przecinkiem jako separatorem dziesiętnym", () => {
    expect(parseAmountInput("123,45")?.toFixed(2)).toBe("123.45");
  });

  it("parsuje liczby z punktem jako separatorem dziesiętnym", () => {
    expect(parseAmountInput("123.45")?.toFixed(2)).toBe("123.45");
  });

  it("zwraca null dla pustego stringa", () => {
    expect(parseAmountInput("")).toBeNull();
    expect(parseAmountInput("   ")).toBeNull();
  });

  it("zwraca null dla niepoprawnego inputu", () => {
    expect(parseAmountInput("abc")).toBeNull();
  });

  it("parsuje liczby ujemne (walidacja znaku jest sprawą warstwy formularza, nie parsera)", () => {
    expect(parseAmountInput("-50")?.toFixed(2)).toBe("-50.00");
  });
});

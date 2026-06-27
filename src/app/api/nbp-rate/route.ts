import { NextRequest, NextResponse } from "next/server";
import { FX_CURRENCIES, fetchNbpRate, type FxCurrency } from "@/lib/nbp";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isFxCurrency(value: string): value is FxCurrency {
  return (FX_CURRENCIES as string[]).includes(value);
}

export async function GET(request: NextRequest) {
  const currency = request.nextUrl.searchParams.get("currency") ?? "";
  const date = request.nextUrl.searchParams.get("date") ?? "";

  if (!isFxCurrency(currency)) {
    return NextResponse.json({ error: "Nieprawidłowa waluta" }, { status: 400 });
  }
  if (!DATE_RE.test(date)) {
    return NextResponse.json({ error: "Nieprawidłowa data dokumentu" }, { status: 400 });
  }

  const result = await fetchNbpRate(currency, date);
  if (!result) {
    return NextResponse.json(
      { error: "Nie udało się pobrać kursu NBP dla tej daty — wpisz kurs ręcznie" },
      { status: 502 },
    );
  }

  return NextResponse.json(result);
}

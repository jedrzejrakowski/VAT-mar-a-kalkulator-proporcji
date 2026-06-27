"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import { buttonPrimary, errorText, input, label } from "@/lib/ui";

const initialState: LoginState = { error: null };

export function LoginForm({ from }: { from: string }) {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="w-full max-w-sm border border-app-border bg-white">
      <div className="border-b border-app-border bg-app-header px-4 py-2.5">
        <h1 className="text-sm font-bold tracking-wide text-white">KALKULATOR VAT MARŻA</h1>
      </div>
      <div className="space-y-4 p-4">
        <input type="hidden" name="from" value={from} />
        <div>
          <label htmlFor="password" className={label}>
            Hasło
          </label>
          <input id="password" name="password" type="password" required autoFocus className={input} />
        </div>
        {state.error && <p className={errorText}>{state.error}</p>}
        <button type="submit" disabled={isPending} className={`${buttonPrimary} w-full justify-center`}>
          {isPending ? "Logowanie…" : "Zaloguj się"}
        </button>
      </div>
    </form>
  );
}

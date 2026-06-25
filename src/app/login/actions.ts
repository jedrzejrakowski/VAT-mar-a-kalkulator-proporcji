"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, SESSION_TTL_SECONDS, createSessionToken } from "@/lib/session";
import { verifyPassword } from "@/lib/password";

export interface LoginState {
  error: string | null;
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const password = formData.get("password");
  const from = formData.get("from");

  if (typeof password !== "string" || password.length === 0 || !(await verifyPassword(password))) {
    return { error: "Nieprawidłowe hasło." };
  }

  const token = await createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  const destination = typeof from === "string" && from.startsWith("/") ? from : "/dashboard";
  redirect(destination);
}

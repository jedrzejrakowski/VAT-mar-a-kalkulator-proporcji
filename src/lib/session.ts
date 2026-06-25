import { SignJWT, jwtVerify } from "jose";

/**
 * Tylko `jose` — ten moduł jest importowany przez `proxy.ts`, który działa
 * w Edge Runtime i nie ma dostępu do modułów `node:*` (stąd weryfikacja
 * hasła z `node:crypto` żyje osobno w `lib/password.ts`, importowanym
 * wyłącznie z Node-runtime Server Actions).
 */

export const COOKIE_NAME = "vat_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 godzin

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET musi być ustawiony i mieć min. 32 znaki");
  }
  return new TextEncoder().encode(secret);
}

/** Tworzy podpisany JWT (HS256) bez żadnych danych osobistych — tylko marker sesji. */
export async function createSessionToken(): Promise<string> {
  return new SignJWT({ sub: "app-user" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

/** Weryfikuje token sesji; nigdy nie wyrzuca błędu na zewnątrz. */
export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    await jwtVerify(token, getSecretKey());
    return true;
  } catch {
    return false;
  }
}

import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Stałoczasowe porównanie hasła z env var APP_PASSWORD. Hashujemy oba ciągi
 * do bufora o stałej długości (SHA-256) przed `timingSafeEqual`, żeby uniknąć
 * wczesnego zwrotu przy różnej długości wejścia (co samo by ujawniało
 * informację o długości hasła przez czas odpowiedzi).
 *
 * Node-only (node:crypto) — importować tylko z kodu działającego w Node
 * runtime (Server Actions), nigdy z `proxy.ts` (Edge Runtime).
 */
export async function verifyPassword(candidate: string): Promise<boolean> {
  const expected = process.env.APP_PASSWORD;
  if (!expected) {
    throw new Error("APP_PASSWORD nie jest ustawiony");
  }
  const candidateHash = createHash("sha256").update(candidate).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(candidateHash, expectedHash);
}

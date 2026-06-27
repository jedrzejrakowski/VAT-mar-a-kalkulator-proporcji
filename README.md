# Kalkulator VAT marża — imprezy UE/poza UE

Aplikacja do rozliczania VAT marża (art. 119 ustawy o VAT) dla imprez turystycznych
realizowanych częściowo w UE (23%), a częściowo poza UE (0%). Marża jest dzielona
metodą proporcji kosztowej: proporcja poza UE = suma kosztów bezpośrednich poza UE /
suma wszystkich kosztów bezpośrednich. Pełny wzór i kluczowe decyzje zaokrągleń są
opisane jako komentarze w [`src/lib/vatMargin.ts`](src/lib/vatMargin.ts) — to jest
jedyne źródło prawdy dla logiki podatkowej w tym projekcie.

## Stack

- **Next.js 16** (App Router, TypeScript) — wdrożenie na [Vercel](https://vercel.com/).
- **Postgres przez Neon** (Vercel Marketplace) + **Prisma 6** (`prisma-client-js`) jako ORM.
- **decimal.js** do arytmetyki pieniężnej (bez błędów zmiennoprzecinkowych).
- **jose** do podpisywania sesji (JWT, Edge-compatible) — jedno wspólne logowanie
  hasłem (bez systemu wielu kont).
- **Tailwind CSS 4** do stylów.
- **Vitest** do testów silnika liczącego.

## Rozwój lokalny

1. Zainstaluj zależności:

   ```bash
   npm install
   ```

2. Skopiuj `.env.example` do `.env` i wypełnij:

   - `DATABASE_URL` — connection string do Postgres. Najprościej: darmowy projekt na
     [neon.tech](https://neon.tech), albo lokalny Postgres w Dockerze:
     ```bash
     docker run -d --name vat-marza-dev-db -e POSTGRES_PASSWORD=devpassword \
       -e POSTGRES_DB=vat_marza -p 127.0.0.1:5433:5432 \
       -v vat-marza-pgdata:/var/lib/postgresql/data postgres:16-alpine
     ```
     Nazwany wolumen `vat-marza-pgdata` sprawia, że dane przeżywają restart i
     ponowne utworzenie kontenera (`docker rm`). Wtedy
     `DATABASE_URL="postgresql://postgres:devpassword@127.0.0.1:5433/vat_marza?schema=public"`.
   - `AUTH_SECRET` — losowy sekret min. 32 znaki, np. `openssl rand -base64 32`.
   - `APP_PASSWORD` — hasło, którym będziesz logować się do aplikacji.

3. Zastosuj migracje i wygeneruj klienta Prisma:

   ```bash
   npx prisma migrate dev --name init
   ```

4. Uruchom serwer dev:

   ```bash
   npm run dev
   ```

   Aplikacja jest na [http://localhost:3000](http://localhost:3000). Wejście na `/`
   bez sesji przekieruje do `/login` — zaloguj się hasłem z `APP_PASSWORD`.

## Testy

```bash
npm run test
```

Testy (`src/lib/vatMargin.test.ts`) sprawdzają wzór na konkretnych przypadkach
liczbowych: mieszany UE/poza UE, 100% poza UE, 100% UE, brak kosztów (proporcja 0,
bez dzielenia przez zero) i marżę ujemną (VAT liczony dosłownie, nie zerowany) —
łącznie z sumą kontrolną, że części marży sumują się dokładnie do marży brutto.

## Wdrożenie na Vercel

1. Połącz repozytorium z Vercel (Import Project).
2. W zakładce **Storage** projektu dodaj integrację **Neon** (Vercel Marketplace →
   Neon → Create/Connect database) — automatycznie ustawi `DATABASE_URL` w
   Environment Variables.
3. Dodaj ręcznie w **Settings → Environment Variables**: `AUTH_SECRET` i
   `APP_PASSWORD` (Production, ewentualnie też Preview).
4. Deploy: Vercel uruchomi `npm run build`, czyli
   `prisma generate && prisma migrate deploy && next build` — migracje z
   `prisma/migrations/` zostaną zaaplikowane na bazie Neon automatycznie przy
   każdym deployu.

## Struktura projektu

```
prisma/schema.prisma       — model danych (Event, CostItem)
src/lib/vatMargin.ts       — silnik liczący VAT marża (czysta funkcja, bez zależności od Next/Prisma)
src/lib/session.ts         — sesja JWT (jose, Edge-safe) — używane przez proxy.ts
src/lib/password.ts        — weryfikacja hasła (node:crypto) — tylko Node runtime
src/lib/csv.ts             — eksport CSV (BOM, separator ';', przecinek dziesiętny — pod polski Excel)
src/proxy.ts               — ochrona dostępu (dawne "middleware", Next.js 16 nazywa to "proxy")
src/actions/events.ts      — Server Actions: createEvent / updateEvent / deleteEvent
src/components/EventForm.tsx — formularz z dynamicznymi kosztami i live preview rozliczenia
src/app/(app)/             — strony za logowaniem: dashboard, events/*
src/app/login/, logout/    — logowanie/wylogowanie
```

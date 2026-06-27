import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-app-border bg-app-header px-4 py-2.5">
        <Link href="/dashboard" className="text-sm font-bold tracking-wide text-white">
          KALKULATOR VAT MARŻA
        </Link>
        <LogoutButton />
      </header>
      <div className="border-b border-app-border bg-app-header-light px-4 py-1 text-[11px] text-white/70">
        Rozliczenie VAT marża — imprezy turystyczne UE / poza UE
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

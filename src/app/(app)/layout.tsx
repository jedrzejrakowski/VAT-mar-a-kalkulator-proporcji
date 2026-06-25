import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <Link href="/dashboard" className="text-base font-semibold text-slate-900">
          Kalkulator VAT marża
        </Link>
        <LogoutButton />
      </header>
      <div className="px-6 py-6">{children}</div>
    </div>
  );
}

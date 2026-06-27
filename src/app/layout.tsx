import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kalkulator VAT marża",
  description: "Rozliczenie VAT marża dla imprez turystycznych UE/poza UE",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl">
      <body className="min-h-screen bg-app-bg text-sm text-app-text antialiased">{children}</body>
    </html>
  );
}

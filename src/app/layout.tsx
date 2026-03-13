import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Sala del Beat",
  description:
    "Alquiler de equipos de DJ con sistema de reservas online. Sala dark/electrónica con luces de neón."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-background text-white">
        <div className="fixed inset-0 -z-10 bg-gradient-to-br from-[#050510] via-[#05030a] to-black" />
        <div className="fixed -z-10 inset-0 opacity-40 pointer-events-none">
          <div className="absolute -left-10 top-20 h-72 w-72 rounded-full bg-neonCyan blur-3xl" />
          <div className="absolute right-0 bottom-0 h-72 w-72 rounded-full bg-neonViolet blur-3xl" />
        </div>
        <main className="relative max-w-6xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}

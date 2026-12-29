import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "MESA 10 — Conselho de Inteligências", description: "Debates por voz com dez inteligências artificiais e participação humana." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="pt-BR"><body>{children}</body></html>; }

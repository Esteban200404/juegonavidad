import type { Metadata } from "next";
import { Mountains_of_Christmas, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const festiveFont = Mountains_of_Christmas({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-festive",
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Santa Secreto 🎄 Juego de Navidad",
  description: "Ingresa tu código único para descubrir tu Santa Secreto, dejar tus pistas y jugar en el ranking navideño.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${festiveFont.variable} ${bodyFont.variable}`}>
      <body className="font-sans antialiased selection:bg-red-500/40 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}

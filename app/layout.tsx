import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MathChecker",
  description: "Mathe-Aufgaben hochladen und Schritt für Schritt lösen"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}

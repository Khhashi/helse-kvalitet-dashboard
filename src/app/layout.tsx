import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Helse-kvalitet-dashboard | Tonsilleregisteret",
  description:
    "Utforsk og sammenlign kvalitetsdata fra Tonsilleregisteret på tvers av norske helseforetak.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nb" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

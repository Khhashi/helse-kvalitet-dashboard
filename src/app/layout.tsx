import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Helse-kvalitet-dashboard | Tonsilleregisteret",
    template: "%s | Helse-kvalitet-dashboard",
  },
  description:
    "Utforsk og sammenlign kvalitetsdata fra Tonsilleregisteret på tvers av norske helseforetak.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nb" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

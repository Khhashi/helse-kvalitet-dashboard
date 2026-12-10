import Link from "next/link";
import type { ReactNode } from "react";
import { NorthernLights } from "@/components/NorthernLights";

export function PageHeader({ children }: { children: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-brand-soft text-brand">
      <NorthernLights />
      <div className="relative mx-auto max-w-3xl px-4 pb-8 sm:px-8 sm:pb-12">
        <nav
          aria-label="Hovedmeny"
          className="flex items-center justify-between gap-4 py-4 sm:py-6"
        >
          <Link href="/" className="flex min-h-11 items-center font-semibold">
            Helsekvalitet
          </Link>
          <a
            href="https://github.com/Khhashi/helse-kvalitet-dashboard"
            className="flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
          >
            GitHub
          </a>
        </nav>
        {children}
      </div>
    </header>
  );
}

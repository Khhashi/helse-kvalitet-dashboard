import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <nav aria-label="Hovedmeny" className="flex items-center justify-between gap-4 py-4 sm:py-6">
        <Link href="/" className="flex min-h-11 items-center text-lg font-semibold tracking-tight">
          Helsekvalitet
        </Link>
        <a
          href="https://github.com/Khhashi/helse-kvalitet-dashboard"
          className="flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-medium hover:bg-brand-soft"
        >
          GitHub
        </a>
      </nav>
      {children}
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="mb-4 text-5xl font-semibold tracking-tight">Fant ikke siden</h1>
      <p className="mb-8 text-muted">
        Helseforetaket eller siden du leter etter finnes ikke.
      </p>
      <Link
        href="/"
        className="inline-block rounded-full bg-brand px-6 py-3 font-medium text-white hover:bg-brand-deep"
      >
        Tilbake til oversikt
      </Link>
    </main>
  );
}

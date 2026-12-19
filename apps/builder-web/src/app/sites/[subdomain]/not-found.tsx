// apps/builder-web/src/app/sites/[subdomain]/not-found.tsx
import React from "react";
import Link from "next/link";

export default function SubdomainNotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-6">
      <div className="inline-block rounded-full border border-violet-500/40 bg-violet-950/50 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-violet-300">
        404 • PiNet Storefront Not Found
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          This storefront subdomain could not be found
        </h1>
        <p className="text-sm text-slate-400">
          The requested PiNet or multi-tenant storefront slug may not exist yet, may still be a draft, or may be point to a different project ID.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/sites"
          className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
        >
          Browse All PiNet Sites
        </Link>

        <Link
          href="/sites/pinet-genesis-store"
          className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-violet-500"
        >
          Open Genesis Storefront
        </Link>

        <Link
          href="/"
          className="rounded-lg border border-slate-800 bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-slate-600"
        >
          Open AI Builder Studio
        </Link>
      </div>
    </div>
  );
}


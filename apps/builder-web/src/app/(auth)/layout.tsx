"use client";

import React from "react";
import Link from "next/link";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50">
      <header className="border-b border-slate-800/80 bg-slate-900/60 px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-extrabold tracking-tight text-white"
          >
            PiNet <span className="text-violet-400">AI Studio</span>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/store/pinet-genesis-store"
              className="text-slate-300 hover:text-white"
            >
              Live Storefront
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-700"
            >
              Studio Canvas
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl">{children}</div>
      </main>
    </div>
  );
}


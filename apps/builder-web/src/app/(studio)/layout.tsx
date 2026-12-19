"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "AI Canvas" },
  { href: "/templates", label: "Templates" },
  { href: "/billing", label: "Plans & Pi Billing" },
  { href: "/export", label: "HTML / PiNet Export" },
];

export default function StudioGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50">
      <nav className="border-b border-slate-800 bg-slate-900/90 backdrop-blur px-4 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-extrabold tracking-tight text-white"
            >
              PiNet <span className="text-violet-400">AI Studio</span>
            </Link>

            <div className="flex items-center gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-violet-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <Link
            href="/store/pinet-genesis-store"
            className="rounded-lg border border-violet-500/40 bg-violet-950/50 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-900/50"
          >
            Open Live Pi Storefront →
          </Link>
        </div>
      </nav>

      <div className="flex-1">{children}</div>
    </div>
  );
}


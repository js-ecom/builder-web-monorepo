"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { STOREFRONT_TEMPLATES } from "@jsweb/templates-kit";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

interface SiteProjectItem {
  id: string;
  name: string;
  slug: string;
  planTier?: string;
}

export default function SitesDirectoryPage() {
  const [projects, setProjects] = useState<SiteProjectItem[]>([
    {
      id: "pinet-genesis-store",
      name: "PiNet Genesis Storefront",
      slug: "pinet-genesis-store",
      planTier: "PRO",
    },
  ]);
  const [selectedSlug, setSelectedSlug] = useState("pinet-genesis-store");
  const [embedSnippet, setEmbedSnippet] = useState("");
  const [loadingEmbed, setLoadingEmbed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/projects`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.projects)
          ? data.projects
          : null;
        if (list && list.length > 0) {
          setProjects(list);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  async function handleLoadEmbed(projectId: string) {
    setSelectedSlug(projectId);
    setLoadingEmbed(true);
    setCopied(false);
    try {
      const res = await fetch(
        `${API_BASE}/exporter/projects/${encodeURIComponent(projectId)}/embed`
      );
      if (!res.ok) {
        throw new Error(`Embed endpoint returned ${res.status}`);
      }
      const data = (await res.json()) as { embedHtml?: string };
      setEmbedSnippet(data.embedHtml || "");
    } catch (err: any) {
      setEmbedSnippet(
        `<!-- Unable to fetch embed snippet for ${projectId}: ${err?.message || "gateway offline"} -->`
      );
    } finally {
      setLoadingEmbed(false);
    }
  }

  function handleCopyEmbed() {
    if (!embedSnippet) return;
    navigator.clipboard.writeText(embedSnippet);
    setCopied(true);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            PiNet & Google Sites Storefronts
          </h1>
          <p className="text-sm text-slate-400">
            Launch live Pi Browser storefronts or copy embeddable HTML snippets for PiNet and Google Sites.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/export"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-500"
          >
            Full HTML Exporter
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
          >
            + Open Builder
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {projects.map((site) => {
          const targetId = site.slug || site.id;
          return (
            <article
              key={site.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-violet-400">
                  <span>/{site.slug}</span>
                  <span>{site.planTier || "FREE"}</span>
                </div>
                <h2 className="text-lg font-bold text-white">{site.name}</h2>
                <p className="text-xs text-slate-400">
                  {STOREFRONT_TEMPLATES[0]?.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Link
                  href={`/store/${encodeURIComponent(targetId)}`}
                  className="flex-1 rounded-lg bg-violet-600 py-2 text-center text-xs font-semibold text-white hover:bg-violet-500"
                >
                  Open Storefront
                </Link>
                <button
                  type="button"
                  onClick={() => handleLoadEmbed(targetId)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  Embed HTML
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {embedSnippet && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
              {loadingEmbed
                ? `Loading embed for ${selectedSlug}...`
                : `Embeddable HTML — ${selectedSlug}`}
            </div>
            <button
              type="button"
              onClick={handleCopyEmbed}
              className="rounded-lg bg-purple-600 px-3 py-1 text-xs font-semibold text-white hover:bg-purple-500 cursor-pointer"
            >
              {copied ? "Copied Snippet" : "Copy Embed HTML"}
            </button>
          </div>
          <pre className="max-h-72 overflow-auto rounded-xl bg-slate-950 p-3.5 text-[11px] font-mono text-emerald-300">
            {embedSnippet}
          </pre>
        </section>
      )}
    </div>
  );
}


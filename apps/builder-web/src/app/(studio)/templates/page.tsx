"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { STOREFRONT_TEMPLATES } from "@jsweb/templates-kit";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function StudioTemplatesPage() {
  const router = useRouter();
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [status, setStatus] = useState("");
  const [cloningId, setCloningId] = useState<string | null>(null);

  async function handleClone(templateId: string) {
    if (!projectId.trim()) return;
    setCloningId(templateId);
    setStatus("");

    try {
      const res = await fetch(
        `${API_BASE}/templates/${encodeURIComponent(templateId)}/clone`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId: projectId.trim() }),
        }
      );
      if (!res.ok) {
        throw new Error(`Clone failed (${res.status})`);
      }
      setStatus(`Cloned ${templateId} into project ${projectId}. Redirecting...`);
      router.push("/");
    } catch (err: any) {
      setStatus(err?.message || "Failed to clone template");
    } finally {
      setCloningId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Pi Storefront Starter Kits
          </h1>
          <p className="text-sm text-slate-400">
            Clone a prebuilt Pi Network commerce AST into your active project.
          </p>
        </div>

        <input
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          placeholder="Target projectId"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
        />
      </header>

      {status && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {status}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {STOREFRONT_TEMPLATES.map((tpl) => (
          <article
            key={tpl.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4"
          >
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-violet-950 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
                {tpl.category}
              </span>
              <h2 className="text-lg font-bold text-white">{tpl.name}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {tpl.description}
              </p>
              <div className="pt-2 text-[11px] font-mono text-slate-500">
                {tpl.blocks.length} AST blocks included
              </div>
            </div>

            <button
              type="button"
              disabled={cloningId === tpl.id}
              onClick={() => handleClone(tpl.id)}
              className="w-full rounded-lg bg-violet-600 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
            >
              {cloningId === tpl.id ? "Cloning..." : "Use This Template"}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}


"use client";

import React, { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function StudioExportPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [htmlOutput, setHtmlOutput] = useState("");
  const [filename, setFilename] = useState("storefront.html");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleFetchExport() {
    if (!projectId.trim()) return;
    setLoading(true);
    setCopied(false);

    try {
      const res = await fetch(
        `${API_BASE}/exporter/projects/${encodeURIComponent(projectId.trim())}/bundle`
      );
      if (!res.ok) throw new Error(`Export failed (${res.status})`);
      const data = (await res.json()) as { html?: string; filename?: string };
      setHtmlOutput(data.html || "");
      setFilename(data.filename || `${projectId.trim()}.html`);
    } catch (err: any) {
      setHtmlOutput(`<!-- ${err?.message || "Export failed"} -->`);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!htmlOutput) return;
    navigator.clipboard.writeText(htmlOutput);
    setCopied(true);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Static PiNet & Google Sites Exporter
        </h1>
        <p className="text-sm text-slate-400">
          Compile your storefront AST and SKU catalog into a single self-contained HTML file with Pi SDK v2 checkout.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          placeholder="projectId"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100"
        />
        <button
          type="button"
          disabled={loading}
          onClick={handleFetchExport}
          className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Compiling Bundle..." : "Compile HTML Bundle"}
        </button>
        {htmlOutput && (
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-violet-500 cursor-pointer"
          >
            {copied ? "Copied!" : `Copy ${filename}`}
          </button>
        )}
      </div>

      {htmlOutput && (
        <pre className="max-h-[520px] overflow-auto rounded-xl border border-slate-800 bg-slate-900 p-4 text-xs text-emerald-300">
          {htmlOutput}
        </pre>
      )}
    </div>
  );
}


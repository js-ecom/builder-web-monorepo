"use client";

import React, { useMemo, useState } from "react";
import {
  STOREFRONT_TEMPLATES,
  StorefrontAstBlock,
  cloneTemplateBlocks,
} from "@jsweb/templates-kit";
import { StorefrontAstRenderer } from "@jsweb/ui-blocks";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function BuilderStudioPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [prompt, setPrompt] = useState(
    "Minimalist Pi Network electronics & digital pass storefront with 10% Pi Ad reward coupons"
  );
  const [discountPct, setDiscountPct] = useState(10);
  const [blocks, setBlocks] = useState<StorefrontAstBlock[]>(() =>
    cloneTemplateBlocks(STOREFRONT_TEMPLATES[0])
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [exportedHtml, setExportedHtml] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedBlockId) ?? null,
    [blocks, selectedBlockId]
  );

  async function handleGenerateAiLayout(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setStatusMessage("");

    try {
      const res = await fetch(`${API_BASE}/ai/generate-layout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: projectId.trim() || undefined,
          prompt: prompt.trim(),
          discountPct,
        }),
      });
      if (!res.ok) {
        throw new Error(`Gateway returned ${res.status}`);
      }
      const data = (await res.json()) as { blocks?: StorefrontAstBlock[] };
      if (Array.isArray(data.blocks) && data.blocks.length > 0) {
        setBlocks(data.blocks);
        setSelectedBlockId(data.blocks[0].id);
        setStatusMessage("Generated new storefront AST via /api/ai/generate-layout.");
      }
    } catch (err: any) {
      setStatusMessage(err?.message || "Failed to generate AI layout");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleApplyTemplate(templateId: string) {
    const tpl = STOREFRONT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const cloned = cloneTemplateBlocks(tpl);
    setBlocks(cloned);
    setSelectedBlockId(cloned[0]?.id ?? null);
    setStatusMessage(`Loaded template: ${tpl.name}`);
  }

  async function handleExportBundle() {
    if (!projectId.trim()) return;
    setStatusMessage("Exporting standalone PiNet HTML bundle...");
    try {
      const res = await fetch(
        `${API_BASE}/exporter/projects/${encodeURIComponent(projectId.trim())}/bundle`
      );
      if (!res.ok) {
        throw new Error(`Export failed (${res.status})`);
      }
      const data = (await res.json()) as { html?: string; filename?: string };
      setExportedHtml(data.html || "");
      setStatusMessage(`Exported ${data.filename || "storefront.html"}`);
    } catch (err: any) {
      setStatusMessage(err?.message || "Export failed");
    }
  }

  function updateSelectedHeadline(nextHeadline: string) {
    if (!selectedBlock) return;
    setBlocks((prev) =>
      prev.map((block) => {
        if (block.id !== selectedBlock.id) return block;
        return {
          ...block,
          props: {
            ...block.props,
            headline: nextHeadline,
          },
        } as StorefrontAstBlock;
      })
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Pi AI Storefront Builder
          </h1>
          <p className="text-sm text-slate-400">
            Prompt-driven AST storefront blocks, Pi Ad reward coupons, and Pi SDK v2 checkout.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            placeholder="projectId"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
          />
          <button
            type="button"
            onClick={handleExportBundle}
            className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
          >
            Export HTML Bundle
          </button>
        </div>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-4 space-y-5">
          <form
            onSubmit={handleGenerateAiLayout}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3"
          >
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              AI Layout Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-sm text-slate-100"
            />

            <div className="flex items-center justify-between gap-3">
              <label className="text-xs text-slate-400">
                Pi Ad Reward (%)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value) || 10)}
                className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full rounded-lg bg-purple-600 py-2 text-sm font-semibold text-white hover:bg-purple-500 disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? "Generating AST..." : "Generate Storefront AST"}
            </button>
          </form>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Starter Templates
            </div>
            {STOREFRONT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleApplyTemplate(tpl.id)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3 text-left hover:border-violet-500/60 cursor-pointer"
              >
                <div className="text-sm font-semibold text-white">{tpl.name}</div>
                <div className="text-xs text-slate-400 mt-0.5">{tpl.description}</div>
              </button>
            ))}
          </div>

          {selectedBlock && "headline" in selectedBlock.props && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Selected Block ({selectedBlock.type})
              </div>
              <input
                value={String(selectedBlock.props.headline || "")}
                onChange={(e) => updateSelectedHeadline(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>
          )}
        </aside>

        <main className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <StorefrontAstRenderer
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={setSelectedBlockId}
              handlers={{
                activeDiscountPct: discountPct,
                onClaimAdReward: (pct) =>
                  setStatusMessage(`Previewing ${pct}% Pi Ad reward banner action`),
                onSelectProduct: (item) =>
                  setStatusMessage(`Selected ${item.title} (π ${item.pricePi}) for Pi checkout`),
              }}
            />
          </div>

          {exportedHtml && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Exported HTML / Google Sites Snippet
              </div>
              <pre className="max-h-60 overflow-auto rounded-lg bg-slate-950 p-3 text-[11px] text-emerald-300">
                {exportedHtml}
              </pre>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}


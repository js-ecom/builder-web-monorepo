"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  STOREFRONT_TEMPLATES,
  StorefrontAstBlock,
  StorefrontBlockType,
  cloneTemplateBlocks,
  createBlockId,
  normalizeAstBlocks,
} from "@jsweb/templates-kit";
import { StorefrontAstRenderer } from "@jsweb/ui-blocks";
import { BlockInspector } from "./block-inspector";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function buildDefaultBlock(type: StorefrontBlockType): StorefrontAstBlock {
  const id = createBlockId(type);
  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        props: {
          headline: "New Pi Network Storefront Section",
          subheadline: "Instant Pi SDK v2 payments and verified order receipts.",
          ctaLabel: "Shop with Pi",
        },
      };
    case "pi_ad_banner":
      return {
        id,
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct: 10,
          headline: "Watch a Pi Ad to unlock 10% off your order",
          ctaLabel: "Claim 10% Off",
        },
      };
    case "product_grid":
      return {
        id,
        type: "product_grid",
        props: {
          heading: "Featured Pi Products",
          products: [
            {
              id: `sku_${Date.now()}`,
              title: "Pioneer Digital Item",
              description: "Settled natively in Pi.",
              pricePi: 5,
            },
          ],
        },
      };
    case "faq":
      return {
        id,
        type: "faq",
        props: {
          heading: "Frequently Asked Questions",
          items: [
            {
              q: "How do I pay with Pi?",
              a: "Open this storefront in Pi Browser and approve the Pi SDK v2 payment prompt.",
            },
          ],
        },
      };
    case "footer":
      return {
        id,
        type: "footer",
        props: {
          note: "Powered by Pi Network SDK v2 • PiNet AI Studio",
        },
      };
  }
}

export default function StudioVisualEditorPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [blocks, setBlocks] = useState<StorefrontAstBlock[]>(() =>
    cloneTemplateBlocks(STOREFRONT_TEMPLATES[0])
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!projectId.trim()) return;
    let active = true;
    fetch(`${API_BASE}/projects/${encodeURIComponent(projectId.trim())}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((proj) => {
        if (!active || !proj?.astJson) return;
        const parsed = normalizeAstBlocks(proj.astJson);
        if (parsed.length > 0) {
          setBlocks(parsed);
          setSelectedBlockId(parsed[0].id);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [projectId]);

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedBlockId) ?? null,
    [blocks, selectedBlockId]
  );

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setBlocks(copy);
  }

  function addBlock(type: StorefrontBlockType) {
    const next = buildDefaultBlock(type);
    setBlocks((prev) => [...prev, next]);
    setSelectedBlockId(next.id);
  }

  function updateBlock(updated: StorefrontAstBlock) {
    setBlocks((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  }

  function deleteBlock(blockId: string) {
    setBlocks((prev) => prev.filter((item) => item.id !== blockId));
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  }

  async function handleSaveAst() {
    if (!projectId.trim()) return;
    setSaving(true);
    setNotice("");

    try {
      const res = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId.trim())}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ astJson: blocks }),
        }
      );
      if (!res.ok) {
        throw new Error(`Save failed (${res.status})`);
      }
      setNotice(`Saved ${blocks.length} AST blocks to ${projectId}.`);
    } catch (err: any) {
      setNotice(err?.message || "Could not persist AST to gateway");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Visual Storefront AST Editor
          </h1>
          <p className="text-sm text-slate-400">
            Reorder sections, add Pi Ad reward banners, and inspect live block props.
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
            disabled={saving}
            onClick={handleSaveAst}
            className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Storefront AST"}
          </button>
        </div>
      </header>

      {notice && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2 text-xs text-violet-200">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Add Block
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  "hero",
                  "pi_ad_banner",
                  "product_grid",
                  "faq",
                  "footer",
                ] as StorefrontBlockType[]
              ).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => addBlock(type)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-left text-[11px] font-mono text-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  + {type}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Block Layers ({blocks.length})
            </div>
            {blocks.map((block, index) => (
              <div
                key={block.id}
                onClick={() => setSelectedBlockId(block.id)}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                  selectedBlockId === block.id
                    ? "border-violet-500 bg-violet-950/40 text-white"
                    : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                <span className="font-mono truncate">{block.type}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveBlock(index, -1);
                    }}
                    className="px-1 text-slate-400 hover:text-white"
                    title="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveBlock(index, 1);
                    }}
                    className="px-1 text-slate-400 hover:text-white"
                    title="Move down"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <StorefrontAstRenderer
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={setSelectedBlockId}
            />
          </div>
        </main>

        <aside className="lg:col-span-3">
          <BlockInspector
            block={selectedBlock}
            onChange={updateBlock}
            onDelete={deleteBlock}
          />
        </aside>
      </div>
    </div>
  );
}


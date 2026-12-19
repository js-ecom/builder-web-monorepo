"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  STOREFRONT_TEMPLATES,
  StorefrontAstBlock,
  StorefrontBlockType,
  cloneTemplateBlocks,
  createBlockId,
  normalizeAstBlocks,
} from "@jsweb/templates-kit";
import { StorefrontAstRenderer } from "@jsweb/ui-blocks";
import { BlockInspector } from "../block-inspector";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function createDefaultBlock(type: StorefrontBlockType): StorefrontAstBlock {
  const id = createBlockId(type);
  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        props: {
          headline: "Pioneer Storefront Hero Section",
          subheadline: "Instant Pi SDK v2 checkout and verified receipts.",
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
          headline: "Watch a Pi Ad to unlock 10% off your checkout",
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
              title: "Pioneer Digital Edition",
              description: "Settled natively in Pi Network.",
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
          heading: "Storefront FAQ",
          items: [
            {
              q: "How do Pi Ad coupons apply at checkout?",
              a: "HMAC-signed coupons issued after watching a Pi Ad automatically discount your Pi payment.",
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

export default function ProjectVisualEditorPage() {
  const params = useParams<{ projectid?: string }>();
  const rawProjectId = Array.isArray(params?.projectid)
    ? params.projectid[0]
    : params?.projectid || "pinet-genesis-store";
  const projectId = decodeURIComponent(rawProjectId).trim();

  const [blocks, setBlocks] = useState<StorefrontAstBlock[]>(() =>
    cloneTemplateBlocks(STOREFRONT_TEMPLATES[0])
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>("");

  useEffect(() => {
    if (!projectId) return;
    let active = true;
    setLoading(true);

    fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((project) => {
        if (!active) return;
        const parsed = normalizeAstBlocks(project?.astJson);
        if (parsed.length > 0) {
          setBlocks(parsed);
          setSelectedBlockId(parsed[0].id);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedBlockId) ?? null,
    [blocks, selectedBlockId]
  );

  function moveBlock(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const updated = [...blocks];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    setBlocks(updated);
  }

  function addBlock(type: StorefrontBlockType) {
    const block = createDefaultBlock(type);
    setBlocks((prev) => [...prev, block]);
    setSelectedBlockId(block.id);
  }

  function updateBlock(updated: StorefrontAstBlock) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === updated.id ? updated : b))
    );
  }

  function removeBlock(blockId: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  }

  async function handlePersistAst() {
    if (!projectId) return;
    setSaving(true);
    setNotice("");

    try {
      const res = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ astJson: blocks }),
        }
      );
      if (!res.ok) {
        throw new Error(`Save failed (${res.status})`);
      }
      setNotice(`Saved ${blocks.length} AST blocks for "${projectId}".`);
    } catch (err: any) {
      setNotice(err?.message || "Failed to save storefront AST");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-violet-400">
            Project Editor • {projectId}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {loading ? "Loading Project AST..." : `Editing ${projectId}`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/store/${encodeURIComponent(projectId)}`}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-500"
          >
            Preview Storefront →
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handlePersistAst}
            className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Save AST"}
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
              Insert Block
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
              AST Layers ({blocks.length})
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
            onDelete={removeBlock}
          />
        </aside>
      </div>
    </div>
  );
}


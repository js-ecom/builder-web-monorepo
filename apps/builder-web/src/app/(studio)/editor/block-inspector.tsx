"use client";

import React from "react";
import { StorefrontAstBlock } from "@jsweb/templates-kit";

interface BlockInspectorProps {
  block: StorefrontAstBlock | null;
  onChange: (updated: StorefrontAstBlock) => void;
  onDelete: (blockId: string) => void;
}

export function BlockInspector({
  block,
  onChange,
  onDelete,
}: BlockInspectorProps) {
  if (!block) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-xs text-slate-400">
        Select any block in the storefront canvas to edit its properties.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
            Block Inspector
          </div>
          <div className="text-xs font-mono text-slate-300">{block.type}</div>
        </div>
        <button
          type="button"
          onClick={() => onDelete(block.id)}
          className="rounded-md bg-rose-950/70 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-900/70 cursor-pointer"
        >
          Remove
        </button>
      </div>

      {block.type === "hero" && (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Headline
            </label>
            <input
              value={block.props.headline}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, headline: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Subheadline
            </label>
            <textarea
              rows={2}
              value={block.props.subheadline}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, subheadline: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              CTA Button Label
            </label>
            <input
              value={block.props.ctaLabel}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, ctaLabel: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
        </div>
      )}

      {block.type === "pi_ad_banner" && (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Reward Headline
            </label>
            <input
              value={block.props.headline}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, headline: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Discount Percentage (1–50%)
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={block.props.discountPct}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: {
                    ...block.props,
                    discountPct: Math.min(
                      50,
                      Math.max(1, Number(e.target.value) || 10)
                    ),
                  },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Button Label
            </label>
            <input
              value={block.props.ctaLabel}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, ctaLabel: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
        </div>
      )}

      {block.type === "product_grid" && (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Section Heading
            </label>
            <input
              value={block.props.heading}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, heading: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
          <div className="text-[11px] text-slate-400">
            {block.props.products.length} catalog item(s) rendered in grid.
          </div>
        </div>
      )}

      {block.type === "faq" && (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              FAQ Heading
            </label>
            <input
              value={block.props.heading}
              onChange={(e) =>
                onChange({
                  ...block,
                  props: { ...block.props, heading: e.target.value },
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
        </div>
      )}

      {block.type === "footer" && (
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">
            Footer Note
          </label>
          <input
            value={block.props.note}
            onChange={(e) =>
              onChange({
                ...block,
                props: { ...block.props, note: e.target.value },
              })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
          />
        </div>
      )}
    </div>
  );
}


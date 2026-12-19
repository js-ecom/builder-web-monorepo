"use client";

import React, { useState } from "react";
import type { CanvasBlock, EditorThemeTokens } from "@/types/builder";
import { useBuilderStore } from "@/store/useBuilderStore";

export type { CanvasBlock, EditorThemeTokens };

interface CanvasDropzoneProps {
  blocks?: CanvasBlock[];
  theme?: EditorThemeTokens;
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string | null) => void;
  onAddBlock?: (type: string, index?: number) => void;
  onRemoveBlock?: (blockId: string) => void;
  onMoveBlock?: (fromIndex: number, toIndex: number) => void;
}

const PALETTE_BLOCK_TYPES = [
  { type: "HERO_PI", label: "Hero Section" },
  { type: "PRODUCT_GRID", label: "Product Grid" },
  { type: "PI_AD_REWARD_BANNER", label: "Pi Ad Reward Banner" },
  { type: "TRUST_BADGES", label: "Trust Badges" },
  { type: "FAQ", label: "FAQ Accordion" },
  { type: "FOOTER", label: "Storefront Footer" },
];

export function CanvasDropzone({
  blocks: propBlocks,
  theme: propTheme,
  selectedBlockId: propSelectedId,
  onSelectBlock: propOnSelect,
  onAddBlock: propOnAdd,
  onRemoveBlock: propOnRemove,
  onMoveBlock: propOnMove,
}: CanvasDropzoneProps) {
  const storeBlocks = useBuilderStore((s) => s.blocks);
  const storeTheme = useBuilderStore((s) => s.theme);
  const storeSelectedId = useBuilderStore((s) => s.selectedBlockId);
  const storeSelectBlock = useBuilderStore((s) => s.selectBlock);
  const storeAddBlock = useBuilderStore((s) => s.addBlock);
  const storeRemoveBlock = useBuilderStore((s) => s.removeBlock);
  const storeUpdateBlocks = useBuilderStore(
    (s: any) => s.setBlocks ?? s.reorderBlocks ?? null
  );

  const blocks = propBlocks ?? storeBlocks ?? [];
  const theme = propTheme ?? storeTheme;
  const selectedBlockId =
    propSelectedId !== undefined ? propSelectedId : storeSelectedId;
  const handleSelectBlock = propOnSelect ?? storeSelectBlock;
  const handleRemoveBlock = propOnRemove ?? storeRemoveBlock;

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleAddBlockType = (type: string) => {
    if (propOnAdd) {
      propOnAdd(type, blocks.length);
      return;
    }
    storeAddBlock?.(type, {});
  };

  const handleMoveBlockItem = (fromIndex: number, toIndex: number) => {
    if (propOnMove) {
      propOnMove(fromIndex, toIndex);
      return;
    }
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    if (fromIndex >= blocks.length || toIndex >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    storeUpdateBlocks?.(next);
  };

  const handleDragStart = (index: number, e: React.DragEvent) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (index: number, e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDropOnIndex = (targetIndex: number, e: React.DragEvent) => {
    e.preventDefault();
    const rawIndex = e.dataTransfer.getData("text/plain");
    const fromIndex =
      draggedIndex !== null ? draggedIndex : rawIndex ? Number(rawIndex) : -1;

    setDraggedIndex(null);
    setDragOverIndex(null);

    if (fromIndex >= 0 && fromIndex !== targetIndex) {
      handleMoveBlockItem(fromIndex, targetIndex);
    }
  };

  const handlePaletteDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverIndex(null);
    const blockType = e.dataTransfer.getData("application/x-block-type");
    if (blockType) {
      handleAddBlockType(blockType);
    }
  };

  const renderBlockPreview = (block: CanvasBlock) => {
    const normalized = String(block.type || "").toLowerCase();
    const p = block.props || {};

    switch (normalized) {
      case "hero_pi":
      case "hero":
        return (
          <div className="space-y-1.5">
            {p.badge ? (
              <span className="inline-block rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[11px] font-mono text-purple-300">
                {String(p.badge)}
              </span>
            ) : null}
            <div className="text-xl font-bold">
              {String(p.title ?? "PiNet Storefront Hero")}
            </div>
            <p className="text-xs opacity-75">
              {String(
                p.subtitle ??
                  "Pi Network checkout, rewards, and storefront builder."
              )}
            </p>
          </div>
        );

      case "product_grid":
        return (
          <div className="space-y-2">
            <div className="text-sm font-semibold">
              {String(p.heading ?? "Product Catalog")}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Array.isArray(p.products) && p.products.length > 0
                ? p.products.slice(0, 3)
                : [
                    { id: "sample-1", title: "Pi Pass Pro", pricePi: 12.5 },
                    { id: "sample-2", title: "Creator Pack", pricePi: 25 },
                    { id: "sample-3", title: "Storefront Boost", pricePi: 5 },
                  ]
              ).map((prod: any, i: number) => (
                <div
                  key={prod.id ?? i}
                  className="rounded-lg border border-white/10 bg-black/20 p-2.5 text-xs"
                >
                  <div className="font-medium truncate">{String(prod.title)}</div>
                  <div className="font-mono text-purple-300 mt-1">
                    {Number(prod.pricePi ?? 0)} Pi
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "pi_ad_reward_banner":
      case "pi_ad_banner":
        return (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-purple-400/30 bg-purple-950/20 p-3 text-xs">
            <div>
              <div className="font-semibold">
                {String(p.label ?? "Pi Ad Reward Banner")}
              </div>
              <div className="opacity-75">
                {String(
                  p.description ??
                    `Unlock ${Number(p.discountPct ?? 10)}% discount`
                )}
              </div>
            </div>
            <span className="rounded bg-purple-600/40 px-2.5 py-1 font-mono text-[11px]">
              {Number(p.discountPct ?? 10)}% OFF
            </span>
          </div>
        );

      case "trust_badges":
        return (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(Array.isArray(p.badges) && p.badges.length > 0
              ? p.badges
              : [
                  "Pi SDK v2 Verified",
                  "Instant Mainnet Settlement",
                  "Escrow Protected",
                ]
            ).map((badge: any, idx: number) => (
              <span
                key={idx}
                className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px]"
              >
                {typeof badge === "string"
                  ? badge
                  : String(badge?.label ?? "Badge")}
              </span>
            ))}
          </div>
        );

      case "faq":
        return (
          <div className="space-y-1 text-xs">
            <div className="font-semibold text-sm">
              {String(p.heading ?? "FAQ")}
            </div>
            <div className="opacity-75">
              {Array.isArray(p.items) ? p.items.length : 0} items configured
            </div>
          </div>
        );

      case "footer":
        return (
          <div className="flex items-center justify-between text-xs opacity-75 pt-1">
            <span>{String(p.copyright ?? "Powered by Pi Network")}</span>
            <span className="font-mono">{String(p.brandName ?? "PiNet")}</span>
          </div>
        );

      default:
        return (
          <div className="text-xs font-mono opacity-80">
            Block [{block.type}] — {Object.keys(p).length} props
          </div>
        );
    }
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handlePaletteDrop}
      style={{
        backgroundColor: theme?.bgColor ?? "#0F172A",
        color: theme?.textColor ?? "#F8FAFC",
        fontFamily: theme?.fontBody ?? "Inter, sans-serif",
      }}
      className="min-h-[420px] rounded-2xl border border-white/10 p-4 md:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="text-xs font-mono uppercase tracking-wider opacity-70">
          Storefront Canvas ({blocks.length}{" "}
          {blocks.length === 1 ? "block" : "blocks"})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PALETTE_BLOCK_TYPES.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handleAddBlockType(item.type)}
              className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] hover:border-purple-400/60 hover:bg-purple-500/10 transition"
            >
              + {item.label}
            </button>
          ))}
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-white/20 p-6 text-center space-y-2">
          <div className="text-sm font-medium">Canvas is empty</div>
          <p className="text-xs opacity-70 max-w-md">
            Click a block button above or drag a block from the palette to start
            building your storefront.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, index) => {
            const isSelected = selectedBlockId === block.id;
            const isDragTarget = dragOverIndex === index;

            return (
              <div
                key={block.id}
                draggable
                onDragStart={(e) => handleDragStart(index, e)}
                onDragOver={(e) => handleDragOver(index, e)}
                onDrop={(e) => handleDropOnIndex(index, e)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectBlock?.(block.id);
                }}
                style={{
                  borderRadius: theme?.borderRadius ?? "12px",
                  outline: isSelected
                    ? `2px solid ${theme?.primaryColor ?? "#7C3AED"}`
                    : isDragTarget
                      ? "2px dashed #22D3EE"
                      : "1px solid rgba(255,255,255,0.1)",
                }}
                className="group relative bg-white/5 p-4 transition cursor-pointer"
              >
                <div className="mb-2 flex items-center justify-between text-[11px] font-mono opacity-60">
                  <span>
                    #{index + 1} · {block.type}
                  </span>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                    {index > 0 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveBlockItem(index, index - 1);
                        }}
                        className="rounded bg-white/10 px-1.5 py-0.5 hover:bg-white/20"
                      >
                        Up
                      </button>
                    ) : null}
                    {index < blocks.length - 1 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveBlockItem(index, index + 1);
                        }}
                        className="rounded bg-white/10 px-1.5 py-0.5 hover:bg-white/20"
                      >
                        Down
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveBlock?.(block.id);
                      }}
                      className="rounded bg-red-500/20 px-1.5 py-0.5 text-red-300 hover:bg-red-500/30"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {renderBlockPreview(block)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CanvasDropzone;
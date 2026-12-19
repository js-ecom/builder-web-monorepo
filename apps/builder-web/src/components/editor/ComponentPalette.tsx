"use client";

import React from "react";
import type { CanvasBlock, EditorThemeTokens } from "./CanvasDropzone";

interface ComponentPaletteProps {
  onAddBlock: (type: CanvasBlock["type"], defaultProps?: Record<string, any>) => void;
  onApplyKit: (theme: EditorThemeTokens, blocks: CanvasBlock[]) => void;
}

const PALETTE_ITEMS: Array<{
  type: CanvasBlock["type"];
  label: string;
  description: string;
  defaultProps: Record<string, any>;
}> = [
  {
    type: "HERO_PI",
    label: "Pi Hero Banner",
    description: "Headline, subcopy & primary Pi CTA",
    defaultProps: {
      title: "Next-Gen PiNet Commerce",
      subtitle: "Instant Pioneer checkout powered by Pi SDK v2.",
      ctaText: "Shop Collection",
    },
  },
  {
    type: "PRODUCT_GRID",
    label: "Pi Product Grid",
    description: "Responsive catalog with live Pi pricing",
    defaultProps: { heading: "Trending in Pi", columns: 3 },
  },
  {
    type: "PI_AD_REWARD_BANNER",
    label: "Pi Rewarded Ad Slot",
    description: "Unlock cart discount after watching Pi Ad",
    defaultProps: {
      discountPct: 10,
      label: "Watch a short Pi Ad to unlock 10% off your order!",
    },
  },
  {
    type: "TRUST_BADGES",
    label: "Pi Trust Badges",
    description: "On-chain verification & PiNet badges",
    defaultProps: {},
  },
  {
    type: "FOOTER",
    label: "Storefront Footer",
    description: "PiNet copyright & merchant links",
    defaultProps: { copyright: "© Powered by Pi Network & PiNet" },
  },
];

const PRESET_KITS: Array<{
  id: string;
  name: string;
  badge: string;
  theme: EditorThemeTokens;
  blocks: CanvasBlock[];
}> = [
  {
    id: "kit-cyber-pi",
    name: "Cyber Pi Marketplace",
    badge: "Dark / Neon",
    theme: {
      primaryColor: "#8B5CF6",
      bgColor: "#090D16",
      textColor: "#F8FAFC",
      fontHeading: "Space Grotesk",
      fontBody: "Inter",
      borderRadius: "12px",
    },
    blocks: [
      {
        id: "preset-1",
        type: "HERO_PI",
        props: {
          title: "Web3 & Hardware Drops on PiNet",
          subtitle: "Pay directly with your Pi Wallet in one tap.",
          ctaText: "Explore Drops",
        },
      },
      {
        id: "preset-2",
        type: "PI_AD_REWARD_BANNER",
        props: { discountPct: 15, label: "Watch 1 Pi Ad for 15% Instant Discount" },
      },
      { id: "preset-3", type: "PRODUCT_GRID", props: { heading: "Featured Hardware" } },
    ],
  },
  {
    id: "kit-editorial-luxe",
    name: "Editorial Boutique",
    badge: "Warm / Serif",
    theme: {
      primaryColor: "#D97706",
      bgColor: "#1C1917",
      textColor: "#FAFAF9",
      fontHeading: "Playfair Display",
      fontBody: "Plus Jakarta Sans",
      borderRadius: "4px",
    },
    blocks: [
      {
        id: "preset-lux-1",
        type: "HERO_PI",
        props: {
          title: "Artisan Goods for Pioneers",
          subtitle: "Curated collections settled on the Pi Blockchain.",
          ctaText: "View Lookbook",
        },
      },
      { id: "preset-lux-2", type: "PRODUCT_GRID", props: { heading: "Curated Pieces" } },
      { id: "preset-lux-3", type: "TRUST_BADGES", props: {} },
    ],
  },
];

export function ComponentPalette({ onAddBlock, onApplyKit }: ComponentPaletteProps) {
  return (
    <aside className="w-full h-full bg-slate-900/70 border-r border-slate-800 p-4 space-y-6 overflow-y-auto">
      <div>
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-purple-400 mb-3">
          Drag & Drop Blocks
        </h2>
        <div className="space-y-2">
          {PALETTE_ITEMS.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => onAddBlock(item.type, item.defaultProps)}
              className="w-full text-left p-3 rounded-xl bg-slate-950 hover:bg-slate-800/90 border border-slate-800 hover:border-purple-500/40 transition"
            >
              <div className="text-xs font-semibold text-slate-100">+ {item.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{item.description}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-purple-400 mb-3">
          One-Click Template Kits
        </h2>
        <div className="space-y-2.5">
          {PRESET_KITS.map((kit) => (
            <button
              key={kit.id}
              type="button"
              onClick={() => onApplyKit(kit.theme, kit.blocks)}
              className="w-full text-left p-3 rounded-xl bg-slate-950 hover:border-purple-500/50 border border-slate-800 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100">{kit.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 font-mono">
                  {kit.badge}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: kit.theme.primaryColor }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/20"
                  style={{ backgroundColor: kit.theme.bgColor }}
                />
                <span className="text-[10px] text-slate-400 ml-1">{kit.theme.fontHeading}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}


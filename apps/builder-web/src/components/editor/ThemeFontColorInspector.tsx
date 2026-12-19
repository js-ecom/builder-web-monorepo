"use client";

import React from "react";
import { useBuilderStore } from "@/store/useBuilderStore";

export function ThemeFontColorInspector() {
  const blocks = useBuilderStore((s) => s.blocks);
  const theme = useBuilderStore((s) => s.theme);
  const selectedBlockId = useBuilderStore((s) => s.selectedBlockId);
  const isDirty = useBuilderStore((s) => s.isDirty);
  const canUndo = useBuilderStore((s) => s.past.length > 0);
  const canRedo = useBuilderStore((s) => s.future.length > 0);

  const patchTheme = useBuilderStore((s) => s.patchTheme);
  const updateBlockProps = useBuilderStore((s) => s.updateBlockProps);
  const undo = useBuilderStore((s) => s.undo);
  const redo = useBuilderStore((s) => s.redo);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? null;

  return (
    <aside className="w-full h-full bg-slate-900/70 border-l border-slate-800 p-4 space-y-6 overflow-y-auto text-xs">
      {/* History & Sync Status Bar */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none border border-slate-700 font-semibold transition"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none border border-slate-700 font-semibold transition"
          >
            ↷ Redo
          </button>
        </div>

        <span
          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
            isDirty
              ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
              : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
          }`}
        >
          {isDirty ? "Unsaved" : "Synced"}
        </span>
      </div>

      {/* Global Theme, Color & Font Controls */}
      <div className="space-y-3">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
          Theme, Color & Typography
        </h2>

        <label className="flex items-center justify-between py-1">
          <span className="text-slate-300">Primary Brand Accent</span>
          <input
            type="color"
            value={theme.primaryColor}
            onChange={(e) => patchTheme({ primaryColor: e.target.value })}
            className="w-8 h-7 rounded cursor-pointer bg-transparent"
          />
        </label>

        <label className="flex items-center justify-between py-1">
          <span className="text-slate-300">Secondary Highlight</span>
          <input
            type="color"
            value={theme.secondaryColor || "#22D3EE"}
            onChange={(e) => patchTheme({ secondaryColor: e.target.value })}
            className="w-8 h-7 rounded cursor-pointer bg-transparent"
          />
        </label>

        <label className="flex items-center justify-between py-1">
          <span className="text-slate-300">Storefront Background</span>
          <input
            type="color"
            value={theme.bgColor}
            onChange={(e) => patchTheme({ bgColor: e.target.value })}
            className="w-8 h-7 rounded cursor-pointer bg-transparent"
          />
        </label>

        <label className="flex items-center justify-between py-1">
          <span className="text-slate-300">Primary Text Color</span>
          <input
            type="color"
            value={theme.textColor}
            onChange={(e) => patchTheme({ textColor: e.target.value })}
            className="w-8 h-7 rounded cursor-pointer bg-transparent"
          />
        </label>

        <div>
          <span className="block text-slate-400 mb-1">Heading Font Family</span>
          <select
            value={theme.fontHeading}
            onChange={(e) => patchTheme({ fontHeading: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
          >
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            <option value="Space Grotesk">Space Grotesk</option>
            <option value="Playfair Display">Playfair Display</option>
            <option value="Inter">Inter</option>
            <option value="JetBrains Mono">JetBrains Mono</option>
          </select>
        </div>

        <div>
          <span className="block text-slate-400 mb-1">Body Font Family</span>
          <select
            value={theme.fontBody}
            onChange={(e) => patchTheme({ fontBody: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
          >
            <option value="Inter">Inter</option>
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            <option value="Space Grotesk">Space Grotesk</option>
            <option value="JetBrains Mono">JetBrains Mono</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Corner Radius</span>
            <span className="font-mono">{theme.borderRadius}</span>
          </div>
          <input
            type="range"
            min={0}
            max={28}
            value={parseInt(theme.borderRadius, 10) || 0}
            onChange={(e) => patchTheme({ borderRadius: `${e.target.value}px` })}
            className="w-full accent-purple-500"
          />
        </div>
      </div>

      {/* Selected Block Property Inspector */}
      <div className="pt-4 border-t border-slate-800 space-y-3">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
          Selected Block Settings
        </h2>

        {!selectedBlock ? (
          <p className="text-slate-500">Click any block on the canvas to edit its content.</p>
        ) : (
          <div className="space-y-3">
            <div className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-purple-300">
              {selectedBlock.type}
            </div>

            {selectedBlock.type === "HERO_PI" && (
              <>
                <div>
                  <label className="block text-slate-400 mb-1">Hero Headline</label>
                  <input
                    type="text"
                    value={selectedBlock.props.title || ""}
                    onChange={(e) =>
                      updateBlockProps(selectedBlock.id, { title: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Hero Subtitle</label>
                  <textarea
                    rows={2}
                    value={selectedBlock.props.subtitle || ""}
                    onChange={(e) =>
                      updateBlockProps(selectedBlock.id, { subtitle: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">CTA Button Label</label>
                  <input
                    type="text"
                    value={selectedBlock.props.ctaText || ""}
                    onChange={(e) =>
                      updateBlockProps(selectedBlock.id, { ctaText: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
                  />
                </div>
              </>
            )}

            {selectedBlock.type === "PI_AD_REWARD_BANNER" && (
              <>
                <div>
                  <label className="block text-slate-400 mb-1">Promo Banner Text</label>
                  <input
                    type="text"
                    value={selectedBlock.props.label || ""}
                    onChange={(e) =>
                      updateBlockProps(selectedBlock.id, { label: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Reward Discount (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={selectedBlock.props.discountPct ?? 10}
                    onChange={(e) =>
                      updateBlockProps(selectedBlock.id, {
                        discountPct: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 font-mono"
                  />
                </div>
              </>
            )}

            {selectedBlock.type === "PRODUCT_GRID" && (
              <div>
                <label className="block text-slate-400 mb-1">Section Heading</label>
                <input
                  type="text"
                  value={selectedBlock.props.heading || ""}
                  onChange={(e) =>
                    updateBlockProps(selectedBlock.id, { heading: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
                />
              </div>
            )}

            {selectedBlock.type === "FOOTER" && (
              <div>
                <label className="block text-slate-400 mb-1">Footer Text</label>
                <input
                  type="text"
                  value={selectedBlock.props.copyright || ""}
                  onChange={(e) =>
                    updateBlockProps(selectedBlock.id, { copyright: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}


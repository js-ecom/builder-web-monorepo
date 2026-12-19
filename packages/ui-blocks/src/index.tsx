export * from "./blocks";

import React from "react";
import type { StorefrontAstBlock } from "@jsweb/templates-kit";

export interface StorefrontAstHandlers {
  activeDiscountPct?: number;
  onClaimAdReward?: (requestedPct?: number) => Promise<void> | void;
  onSelectProduct?: (product: any) => void;
}

export interface StorefrontAstRendererProps {
  blocks: StorefrontAstBlock[];
  selectedBlockId?: string;
  onSelectBlock?: (blockId: string) => void;
  handlers?: StorefrontAstHandlers;
  theme?: {
    primaryColor?: string;
    bgColor?: string;
    textColor?: string;
    fontHeading?: string;
    fontBody?: string;
    borderRadius?: string;
  };
}

export function StorefrontAstRenderer({
  blocks,
  selectedBlockId,
  onSelectBlock,
  handlers,
  theme,
}: StorefrontAstRendererProps) {
  const primaryColor = theme?.primaryColor ?? "#7C3AED";
  const borderRadius = theme?.borderRadius ?? "12px";

  return (
    <div className="space-y-8">
      {(blocks ?? []).map((block) => {
        const isSelected = selectedBlockId && selectedBlockId === block.id;
        return (
          <section
            key={block.id}
            onClick={() => onSelectBlock?.(block.id)}
            style={{ borderRadius }}
            className={`p-6 border transition ${
              isSelected
                ? "border-purple-400 ring-2 ring-purple-500/40 bg-purple-950/20"
                : "border-white/10 bg-white/5"
            }`}
          >
            {block.type === "HERO_PI" ? (
              <div className="text-center space-y-4 py-2">
                <h1 className="text-3xl font-bold">
                  {String(block.props?.title ?? "PiNet Storefront")}
                </h1>
                <p className="opacity-80 max-w-2xl mx-auto">
                  {String(block.props?.subtitle ?? "Powered by Pi Network.")}
                </p>
                <span
                  style={{ backgroundColor: primaryColor, borderRadius }}
                  className="inline-block px-5 py-2.5 text-sm font-semibold text-white"
                >
                  {String(block.props?.ctaText ?? "Explore")}
                </span>
              </div>
            ) : block.type === "PI_AD_REWARD_BANNER" ? (
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium">
                  {String(block.props?.label ?? "Rewarded Pi Ad Slot")}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const pct = Number(block.props?.discountPct ?? 10);
                    void handlers?.onClaimAdReward?.(pct);
                  }}
                  style={{ backgroundColor: primaryColor, borderRadius }}
                  className="text-xs font-mono px-3 py-1.5 text-white"
                >
                  {handlers?.activeDiscountPct
                    ? `${handlers.activeDiscountPct}% Active`
                    : `${Number(block.props?.discountPct ?? 10)}% Reward`}
                </button>
              </div>
            ) : (
              <div>
                <div className="text-xs font-mono opacity-60 mb-1">{block.type}</div>
                <div className="text-sm">
                  {String(block.props?.heading ?? block.props?.title ?? "Storefront Block")}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}


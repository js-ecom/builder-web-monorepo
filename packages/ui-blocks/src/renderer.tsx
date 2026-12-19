// packages/ui-blocks/src/renderer.tsx
import React from "react";
import { StorefrontAstBlock } from "@jsweb/templates-kit";
import {
  FaqBlock,
  FooterBlock,
  HeroBlock,
  PiAdBannerBlock,
  ProductGridBlock,
} from "./blocks";
import { StorefrontAstRendererProps } from "./types";

export function StorefrontAstRenderer({
  blocks,
  handlers,
  selectedBlockId,
  onSelectBlock,
}: StorefrontAstRendererProps) {
  const renderBlock = (block: StorefrontAstBlock) => {
    switch (block.type) {
      case "hero":
        return (
          <HeroBlock
            props={block.props}
            onCtaClick={handlers?.onHeroCtaClick}
          />
        );
      case "pi_ad_banner":
        return (
          <PiAdBannerBlock
            props={block.props}
            activeDiscountPct={handlers?.activeDiscountPct}
            onClaimReward={handlers?.onClaimAdReward}
          />
        );
      case "product_grid":
        return (
          <ProductGridBlock
            props={block.props}
            activeDiscountPct={handlers?.activeDiscountPct}
            onSelectProduct={handlers?.onSelectProduct}
          />
        );
      case "faq":
        return <FaqBlock props={block.props} />;
      case "footer":
        return <FooterBlock props={block.props} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {(blocks || []).map((block) => {
        const isSelected = Boolean(selectedBlockId && selectedBlockId === block.id);
        return (
          <div
            key={block.id}
            onClick={onSelectBlock ? () => onSelectBlock(block.id) : undefined}
            style={
              onSelectBlock
                ? {
                    outline: isSelected
                      ? "2px solid #a855f7"
                      : "1px solid transparent",
                    borderRadius: 16,
                    cursor: "pointer",
                  }
                : undefined
            }
          >
            {renderBlock(block)}
          </div>
        );
      })}
    </div>
  );
}


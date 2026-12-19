import type { StorefrontAstBlock, StorefrontTemplate } from "@jsweb/templates-kit";

export interface StorefrontAstHandlers {
  activeDiscountPct?: number;
  onHeroCtaClick?: () => void;
  onClaimAdReward?: (requestedPct?: number) => Promise<void> | void;
  onSelectProduct?: (product: any) => void;
}

export interface StorefrontAstRendererProps {
  blocks: StorefrontAstBlock[];
  selectedBlockId?: string;
  onSelectBlock?: (blockId: string) => void;
  handlers?: StorefrontAstHandlers;
  theme?: Partial<StorefrontTemplate["theme"]> & {
    primaryColor?: string;
    bgColor?: string;
    textColor?: string;
    fontHeading?: string;
    fontBody?: string;
    borderRadius?: string;
  };
}


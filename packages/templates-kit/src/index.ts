export interface StorefrontAstBlock {
  id: string;
  type: string;
  props: Record<string, any>;
  styles?: Record<string, any>;
}

export interface StorefrontProductItem {
  id: string;
  title: string;
  description?: string;
  pricePi: number;
  priceUsd?: number | null;
  inventoryCount?: number;
  images?: string[];
}

export interface StorefrontTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  theme: {
    primaryColor: string;
    bgColor: string;
    textColor: string;
    fontHeading: string;
    fontBody: string;
    borderRadius: string;
  };
  blocks: StorefrontAstBlock[];
}

export type StorefrontBlockType =
  | "HERO_PI"
  | "PI_AD_REWARD_BANNER"
  | "PRODUCT_GRID"
  | "FAQ"
  | "FOOTER"
  | "hero"
  | "pi_ad_banner"
  | "product_grid"
  | "faq"
  | "footer"
  | (string & {});

export function cloneTemplateBlocks(
  blocks: StorefrontAstBlock[] | unknown
): StorefrontAstBlock[] {
  const normalized = normalizeAstBlocks(blocks);
  return normalized.map((block, idx) => ({
    id: `${block.id || "blk"}_${Date.now().toString(36)}_${idx}`,
    type: block.type,
    props: JSON.parse(JSON.stringify(block.props ?? {})),
    styles: JSON.parse(JSON.stringify(block.styles ?? {})),
  }));
}

export function createBlockId(prefix = "blk"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeAstBlocks(input: unknown): StorefrontAstBlock[] {
  if (!Array.isArray(input)) return [];
  return input.map((item, idx) => {
    const record = item && typeof item === "object" ? (item as Record<string, any>) : {};
    return {
      id: typeof record.id === "string" && record.id.length > 0 ? record.id : `blk_${idx + 1}`,
      type: typeof record.type === "string" ? record.type : "HERO_PI",
      props: record.props && typeof record.props === "object" ? record.props : {},
      styles: record.styles && typeof record.styles === "object" ? record.styles : {},
    };
  });
}

export const STOREFRONT_TEMPLATES: StorefrontTemplate[] = [
  {
    id: "luxury-fashion-pi",
    name: "Aurelia Pi Atelier",
    category: "Fashion",
    description: "Minimalist luxury storefront with Pi checkout and rewarded ad perks.",
    theme: {
      primaryColor: "#7C3AED",
      bgColor: "#0F172A",
      textColor: "#F8FAFC",
      fontHeading: "Plus Jakarta Sans",
      fontBody: "Inter",
      borderRadius: "12px",
    },
    blocks: [
      {
        id: "hero_1",
        type: "HERO_PI",
        props: {
          title: "Crafted for PiNet Commerce",
          subtitle: "Shop curated drops with instant Pi Network settlement.",
          ctaText: "Shop Collection",
        },
      },
      {
        id: "ad_banner_1",
        type: "PI_AD_REWARD_BANNER",
        props: {
          label: "Watch a Pi Ad to unlock a member discount",
          discountPct: 10,
        },
      },
      {
        id: "grid_1",
        type: "PRODUCT_GRID",
        props: {
          heading: "Featured Drops",
          columns: 3,
        },
      },
    ],
  },
  {
    id: "digital-goods-pi",
    name: "Pi Digital Foundry",
    category: "Digital Goods",
    description: "Instant delivery storefront for digital assets, templates, and tools.",
    theme: {
      primaryColor: "#4F46E5",
      bgColor: "#090D16",
      textColor: "#F1F5F9",
      fontHeading: "Space Grotesk",
      fontBody: "Inter",
      borderRadius: "8px",
    },
    blocks: [
      {
        id: "hero_2",
        type: "HERO_PI",
        props: {
          title: "Digital Assets & Extensions",
          subtitle: "Instant checkout with Pi SDK v2 across web and mobile.",
          ctaText: "Browse Catalog",
        },
      },
      {
        id: "grid_2",
        type: "PRODUCT_GRID",
        props: {
          heading: "Popular Releases",
          columns: 3,
        },
      },
    ],
  },
];



export type StorefrontBlockType =
  | "hero"
  | "pi_ad_banner"
  | "product_grid"
  | "faq"
  | "footer";

export interface HeroBlockProps {
  headline: string;
  subheadline: string;
  ctaLabel: string;
}

export interface PiAdBannerBlockProps {
  slotType: "rewarded" | "interstitial";
  discountPct: number;
  headline: string;
  ctaLabel: string;
}

export interface StorefrontProductItem {
  id: string;
  title: string;
  description?: string;
  pricePi: number;
}

export interface ProductGridBlockProps {
  heading: string;
  products: StorefrontProductItem[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqBlockProps {
  heading: string;
  items: FaqItem[];
}

export interface FooterBlockProps {
  note: string;
}

export type StorefrontAstBlock =
  | { id: string; type: "hero"; props: HeroBlockProps }
  | { id: string; type: "pi_ad_banner"; props: PiAdBannerBlockProps }
  | { id: string; type: "product_grid"; props: ProductGridBlockProps }
  | { id: string; type: "faq"; props: FaqBlockProps }
  | { id: string; type: "footer"; props: FooterBlockProps };

export type TemplateCategory = "digital-drop" | "ad-rewards" | "membership";

export interface StorefrontTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  description: string;
  accentColor: string;
  blocks: StorefrontAstBlock[];
}



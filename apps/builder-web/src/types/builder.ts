import type { StorefrontAstBlock, StorefrontTemplate } from "@jsweb/templates-kit";

export type BuilderBlockType =
  | "FOOTER"
  | "HERO_PI"
  | "PI_AD_REWARD_BANNER"
  | "PRODUCT_GRID"
  | "TRUST_BADGES"
  | "FAQ"
  | "hero"
  | "pi_ad_banner"
  | "product_grid"
  | "faq"
  | "footer"
  | (string & {});

export interface CanvasBlock {
  id: string;
  type: BuilderBlockType;
  props: Record<string, any>;
  styles?: Record<string, any>;
}

export interface EditorThemeTokens {
  primaryColor: string;
  secondaryColor?: string;
  surfaceColor?: string;
  spacingScale?: string;
  darkMode?: boolean;
  bgColor: string;
  textColor: string;
  fontHeading: string;
  fontBody: string;
  borderRadius: string;
}

export type LayoutBlock = StorefrontAstBlock | CanvasBlock;

export type ThemeTokens = EditorThemeTokens & Partial<StorefrontTemplate["theme"]>;

export interface BuilderProjectState {
  projectId: string | null;
  projectName: string;
  blocks: CanvasBlock[];
  selectedBlockId: string | null;
  theme: EditorThemeTokens;
  isDirty: boolean;
}
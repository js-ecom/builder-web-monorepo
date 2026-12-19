import { StorefrontTemplate, TemplateCategory } from "../types";
import { DIGITAL_DROP_KIT } from "./digital-drop.kit";
import { REWARD_STORE_KIT } from "./reward-store.kit";
import { MEMBERSHIP_KIT } from "./membership.kit";

export { DIGITAL_DROP_KIT } from "./digital-drop.kit";
export { REWARD_STORE_KIT } from "./reward-store.kit";
export { MEMBERSHIP_KIT } from "./membership.kit";

export const STOREFRONT_KITS: StorefrontTemplate[] = [
  DIGITAL_DROP_KIT,
  REWARD_STORE_KIT,
  MEMBERSHIP_KIT,
];

export function getStorefrontKitById(
  kitId: string
): StorefrontTemplate | undefined {
  return STOREFRONT_KITS.find((kit) => kit.id === kitId);
}

export function getStorefrontKitsByCategory(
  category?: TemplateCategory | string
): StorefrontTemplate[] {
  if (!category) return STOREFRONT_KITS;
  return STOREFRONT_KITS.filter((kit) => kit.category === category);
}



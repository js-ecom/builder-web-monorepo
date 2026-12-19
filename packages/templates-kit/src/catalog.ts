import { StorefrontTemplate, TemplateCategory } from "./types";

export const STOREFRONT_TEMPLATES: StorefrontTemplate[] = [
  {
    id: "tpl-pi-digital-drop",
    name: "Pioneer Digital Drop & Collectibles",
    category: "digital-drop",
    description:
      "High-contrast layout for limited digital editions, passes, and creator drops with Pi SDK v2 checkout.",
    accentColor: "#7C3AED",
    blocks: [
      {
        id: "hero_drop_seed",
        type: "hero",
        props: {
          headline: "Limited Pioneer Editions — Built for Pi Browser",
          subheadline:
            "Instant Pi Network settlement, verified receipts, and atomic SKU stock tracking.",
          ctaLabel: "Shop Drop",
        },
      },
      {
        id: "pi_ad_drop_seed",
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct: 10,
          headline: "Watch a Pi Ad to unlock 10% off your order",
          ctaLabel: "Claim 10% Off",
        },
      },
      {
        id: "grid_drop_seed",
        type: "product_grid",
        props: {
          heading: "Featured Drop Releases",
          products: [
            {
              id: "sku_pioneer_pass",
              title: "Genesis Pioneer Pass",
              description: "Digital membership pass settled natively in Pi.",
              pricePi: 5,
            },
            {
              id: "sku_creator_bundle",
              title: "Creator Edition Bundle",
              description: "Limited edition item with atomic inventory control.",
              pricePi: 12.5,
            },
          ],
        },
      },
      {
        id: "faq_drop_seed",
        type: "faq",
        props: {
          heading: "Pi Checkout & Rewards FAQ",
          items: [
            {
              q: "How are Pi Ad reward coupons verified?",
              a: "Each coupon is HMAC-SHA256 signed by the gateway and claimed once in Redis before payment approval.",
            },
          ],
        },
      },
      {
        id: "footer_drop_seed",
        type: "footer",
        props: {
          note: "Powered by Pi Network SDK v2 • Multi-Tenant AI Commerce Studio",
        },
      },
    ],
  },
  {
    id: "tpl-pi-reward-store",
    name: "Rewarded Pi Ad Flash Storefront",
    category: "ad-rewards",
    description:
      "Conversion storefront pairing rewarded Pi Ad coupons with instant digital and physical SKUs.",
    accentColor: "#9333EA",
    blocks: [
      {
        id: "hero_reward_seed",
        type: "hero",
        props: {
          headline: "Watch Pi Ads. Save More. Pay in Pi.",
          subheadline:
            "Server-verified Pi Ad coupons applied automatically during Pi SDK v2 checkout.",
          ctaLabel: "Browse Offers",
        },
      },
      {
        id: "pi_ad_reward_seed",
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct: 15,
          headline: "Complete a rewarded Pi Ad for an instant 15% discount",
          ctaLabel: "Unlock 15% Coupon",
        },
      },
      {
        id: "grid_reward_seed",
        type: "product_grid",
        props: {
          heading: "Flash Catalog",
          products: [
            {
              id: "sku_flash_pass",
              title: "PiNet Flash Pass",
              description: "Instant digital access pass settled in Pi.",
              pricePi: 8,
            },
          ],
        },
      },
      {
        id: "footer_reward_seed",
        type: "footer",
        props: {
          note: "HMAC-Verified Pi Ad Rewards • PiNet Storefront",
        },
      },
    ],
  },
  {
    id: "tpl-pi-membership",
    name: "Creator Club & Pass Storefront",
    category: "membership",
    description:
      "Member storefront for community passes, digital bundles, and companion order tracking.",
    accentColor: "#6D28D9",
    blocks: [
      {
        id: "hero_member_seed",
        type: "hero",
        props: {
          headline: "Join the Pioneer Members Club",
          subheadline:
            "Unlock exclusive member drops and track settlements in the mobile companion app.",
          ctaLabel: "Join with Pi",
        },
      },
      {
        id: "grid_member_seed",
        type: "product_grid",
        props: {
          heading: "Member Passes",
          products: [
            {
              id: "sku_member_annual",
              title: "Annual Pioneer Pass",
              description: "Full access to member drops and releases.",
              pricePi: 20,
            },
          ],
        },
      },
      {
        id: "footer_member_seed",
        type: "footer",
        props: {
          note: "Built with Pi AI E-Commerce Studio",
        },
      },
    ],
  },
];

export function findTemplateById(
  templateId: string
): StorefrontTemplate | undefined {
  return STOREFRONT_TEMPLATES.find((t) => t.id === templateId);
}

export function filterTemplatesByCategory(
  category?: TemplateCategory | string
): StorefrontTemplate[] {
  if (!category) return STOREFRONT_TEMPLATES;
  return STOREFRONT_TEMPLATES.filter((t) => t.category === category);
}



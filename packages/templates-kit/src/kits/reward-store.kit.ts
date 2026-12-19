import { StorefrontTemplate } from "../types";

export const REWARD_STORE_KIT: StorefrontTemplate = {
  id: "tpl-pi-reward-store",
  name: "Rewarded Pi Ad Flash Storefront",
  category: "ad-rewards",
  description:
    "Conversion kit pairing rewarded Pi Ad coupons with fast-moving digital and physical SKUs.",
  accentColor: "#9333EA",
  blocks: [
    {
      id: "hero_reward_kit",
      type: "hero",
      props: {
        headline: "Watch Pi Ads. Save More. Pay in Pi.",
        subheadline:
          "Server-signed Pi Ad coupons applied automatically at checkout across every SKU.",
        ctaLabel: "Browse Deals",
      },
    },
    {
      id: "pi_ad_reward_kit",
      type: "pi_ad_banner",
      props: {
        slotType: "rewarded",
        discountPct: 15,
        headline: "Watch a Pi Ad now for an instant 15% checkout coupon",
        ctaLabel: "Get 15% Off",
      },
    },
    {
      id: "grid_reward_kit",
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
      id: "footer_reward_kit",
      type: "footer",
      props: {
        note: "HMAC-Verified Pi Ad Rewards • PiNet Storefront",
      },
    },
  ],
};



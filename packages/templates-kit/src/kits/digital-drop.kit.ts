import { StorefrontTemplate } from "../types";

export const DIGITAL_DROP_KIT: StorefrontTemplate = {
  id: "tpl-pi-digital-drop",
  name: "Pioneer Digital Drop & Collectibles",
  category: "digital-drop",
  description:
    "High-contrast storefront kit for limited digital editions, passes, and creator drops with Pi SDK v2 checkout.",
  accentColor: "#7C3AED",
  blocks: [
    {
      id: "hero_drop_kit",
      type: "hero",
      props: {
        headline: "Limited Pioneer Editions — Built for Pi Browser",
        subheadline:
          "Instant Pi Network settlement, verified receipts, and atomic SKU inventory control.",
        ctaLabel: "Shop Drop",
      },
    },
    {
      id: "pi_ad_drop_kit",
      type: "pi_ad_banner",
      props: {
        slotType: "rewarded",
        discountPct: 10,
        headline: "Watch a Pi Ad to unlock 10% off your drop order",
        ctaLabel: "Claim 10% Off",
      },
    },
    {
      id: "grid_drop_kit",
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
            description: "Limited edition item with atomic inventory tracking.",
            pricePi: 12.5,
          },
        ],
      },
    },
    {
      id: "faq_drop_kit",
      type: "faq",
      props: {
        heading: "Pi Checkout & Drop FAQ",
        items: [
          {
            q: "How are Pi Ad reward coupons verified?",
            a: "Each coupon is HMAC-SHA256 signed by the gateway and claimed once in Redis before payment approval.",
          },
          {
            q: "Can I export this storefront for PiNet or Google Sites?",
            a: "Yes—export a standalone HTML/AST bundle or embed snippet directly from the gateway or builder.",
          },
        ],
      },
    },
    {
      id: "footer_drop_kit",
      type: "footer",
      props: {
        note: "Powered by Pi Network SDK v2 • Multi-Tenant AI Commerce Studio",
      },
    },
  ],
};



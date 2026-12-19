import { StorefrontTemplate } from "../types";

export const MEMBERSHIP_KIT: StorefrontTemplate = {
  id: "tpl-pi-membership",
  name: "Creator Club & Pass Storefront",
  category: "membership",
  description:
    "Member storefront kit for community passes, digital bundles, and mobile companion order tracking.",
  accentColor: "#6D28D9",
  blocks: [
    {
      id: "hero_member_kit",
      type: "hero",
      props: {
        headline: "Join the Pioneer Members Club",
        subheadline:
          "Unlock exclusive member drops, community perks, and live order tracking in the companion app.",
        ctaLabel: "Join with Pi",
      },
    },
    {
      id: "grid_member_kit",
      type: "product_grid",
      props: {
        heading: "Membership Tiers & Passes",
        products: [
          {
            id: "sku_member_annual",
            title: "Annual Pioneer Pass",
            description: "Full access to member drops and subscriber channels.",
            pricePi: 20,
          },
        ],
      },
    },
    {
      id: "footer_member_kit",
      type: "footer",
      props: {
        note: "Built with JS AI E-Commerce Studio",
      },
    },
  ],
};



import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { StorefrontAstBlock } from "../ai-builder/ai-builder.service";

export interface StorefrontTemplate {
  id: string;
  name: string;
  category: "digital-drop" | "ad-rewards" | "membership";
  description: string;
  accentColor: string;
  blocks: StorefrontAstBlock[];
}

const STARTER_TEMPLATES: StorefrontTemplate[] = [
  {
    id: "tpl-pi-digital-drop",
    name: "Pioneer Digital Drop & Collectibles",
    category: "digital-drop",
    description:
      "High-contrast storefront for limited digital editions, passes, and creator drops with Pi SDK v2 checkout.",
    accentColor: "#7C3AED",
    blocks: [
      {
        id: "hero_drop",
        type: "hero",
        props: {
          headline: "Limited Pioneer Editions — Minted for Pi Browser",
          subheadline:
            "Instant Pi Network settlement, verified order receipts, and zero card chargebacks.",
          ctaLabel: "Claim Edition",
        },
      },
      {
        id: "pi_ad_drop",
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct: 10,
          headline: "Complete a rewarded Pi Ad to unlock 10% off your drop",
          ctaLabel: "Unlock 10% Coupon",
        },
      },
      {
        id: "grid_drop",
        type: "product_grid",
        props: {
          heading: "Featured Drop Releases",
          products: [
            {
              id: "sku_drop_01",
              title: "Genesis Pioneer Pass #01",
              description: "Early-access digital pass with priority drops.",
              pricePi: 5,
            },
            {
              id: "sku_drop_02",
              title: "Creator Vault Collector Pack",
              description: "Limited batch collectible with atomic inventory tracking.",
              pricePi: 15,
            },
          ],
        },
      },
      {
        id: "faq_drop",
        type: "faq",
        props: {
          heading: "Drop & Pi Checkout FAQ",
          items: [
            {
              q: "How is inventory protected during high-demand drops?",
              a: "Stock is decremented atomically inside a database transaction upon Pi payment completion.",
            },
          ],
        },
      },
      {
        id: "footer_drop",
        type: "footer",
        props: {
          note: "Powered by Pi Network SDK v2 • PiNet Commerce Studio",
        },
      },
    ],
  },
  {
    id: "tpl-pi-reward-store",
    name: "Rewarded Pi Ad Flash Storefront",
    category: "ad-rewards",
    description:
      "Conversion-focused layout pairing rewarded Pi Ad coupons with fast-moving digital and physical SKUs.",
    accentColor: "#9333EA",
    blocks: [
      {
        id: "hero_reward",
        type: "hero",
        props: {
          headline: "Watch Pi Ads. Save More. Pay in Pi.",
          subheadline:
            "Server-signed Pi Ad coupons applied automatically at checkout across every SKU.",
          ctaLabel: "Browse Deals",
        },
      },
      {
        id: "pi_ad_reward",
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct: 15,
          headline: "Watch a Pi Ad now for an instant 15% checkout coupon",
          ctaLabel: "Get 15% Off",
        },
      },
      {
        id: "grid_reward",
        type: "product_grid",
        props: {
          heading: "Flash Catalog",
          products: [
            {
              id: "sku_flash_01",
              title: "PiNet Pro Toolkit License",
              description: "Instant digital download key after Pi settlement.",
              pricePi: 8,
            },
          ],
        },
      },
      {
        id: "footer_reward",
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
      "Clean member storefront for community passes, digital bundles, and merchant companion order tracking.",
    accentColor: "#6D28D9",
    blocks: [
      {
        id: "hero_member",
        type: "hero",
        props: {
          headline: "Join the Members Club with Pi",
          subheadline:
            "Unlock exclusive member drops, community perks, and instant Pi receipt history.",
          ctaLabel: "Join Now",
        },
      },
      {
        id: "grid_member",
        type: "product_grid",
        props: {
          heading: "Membership Tiers & Passes",
          products: [
            {
              id: "sku_member_01",
              title: "Annual Pioneer Member Pass",
              description: "Full access to member drops and subscriber channels.",
              pricePi: 20,
            },
          ],
        },
      },
      {
        id: "footer_member",
        type: "footer",
        props: {
          note: "Built with JS AI E-Commerce Studio",
        },
      },
    ],
  },
];

@Injectable()
export class TemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  listTemplates(category?: string): StorefrontTemplate[] {
    if (!category) return STARTER_TEMPLATES;
    return STARTER_TEMPLATES.filter((t) => t.category === category);
  }

  getTemplate(templateId: string): StorefrontTemplate {
    const found = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (!found) {
      throw new NotFoundException(`Template ${templateId} not found`);
    }
    return found;
  }

  async cloneToProject(templateId: string, projectId: string) {
    const template = this.getTemplate(templateId);
    const clonedBlocks = template.blocks.map((block, idx) => ({
      ...block,
      id: `${block.type}_${Date.now()}_${idx}`,
    }));

    const project = await this.prisma.project.update({
      where: { id: projectId },
      data: { astJson: clonedBlocks as any },
    });

    return {
      projectId: project.id,
      templateId: template.id,
      blocks: clonedBlocks,
    };
  }
}


import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface StorefrontAstBlock {
  id: string;
  type: "hero" | "pi_ad_banner" | "product_grid" | "faq" | "footer";
  props: Record<string, any>;
}

@Injectable()
export class AiBuilderService {
  constructor(private readonly prisma: PrismaService) {}

  async generateLayout(params: {
    projectId?: string;
    prompt: string;
    discountPct?: number;
  }): Promise<{ blocks: StorefrontAstBlock[] }> {
    const cleanPrompt =
      (params.prompt || "Pi Network Digital Storefront").trim();
    const rewardPct =
      typeof params.discountPct === "number" && params.discountPct > 0
        ? Math.min(50, Math.round(params.discountPct))
        : 10;

    const now = Date.now();
    const blocks: StorefrontAstBlock[] = [
      {
        id: `hero_${now}`,
        type: "hero",
        props: {
          headline: cleanPrompt.slice(0, 72),
          subheadline:
            "Instant Pi SDK v2 checkout, HMAC-verified Pi Ad reward coupons, and PiNet hosting.",
          ctaLabel: "Shop with Pi",
        },
      },
      {
        id: `pi_ad_${now + 1}`,
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct: rewardPct,
          headline: `Watch a Pi Ad to unlock ${rewardPct}% off your order`,
          ctaLabel: `Claim ${rewardPct}% Off`,
        },
      },
      {
        id: `grid_${now + 2}`,
        type: "product_grid",
        props: {
          heading: "Featured Pi Storefront Items",
          products: [
            {
              id: "sku_pioneer_pass",
              title: "Genesis Pioneer Pass",
              description: "Digital membership pass settled natively in Pi.",
              pricePi: 5,
            },
            {
              id: "sku_creator_pack",
              title: "Creator Edition Bundle",
              description: "Limited release item with atomic stock tracking.",
              pricePi: 12.5,
            },
          ],
        },
      },
      {
        id: `faq_${now + 3}`,
        type: "faq",
        props: {
          heading: "Pi Checkout & Rewards FAQ",
          items: [
            {
              q: "How does Pi Ad coupon redemption work?",
              a: "Complete a rewarded Pi Ad in the Pi Browser to receive a server-signed coupon applied at checkout.",
            },
            {
              q: "Can I export this storefront offline?",
              a: "Yes—export a standalone HTML/AST bundle from Desktop Studio or deploy via PiNet.",
            },
          ],
        },
      },
      {
        id: `footer_${now + 4}`,
        type: "footer",
        props: {
          note: "Powered by Pi Network SDK v2 • Multi-Tenant Commerce Studio",
        },
      },
    ];

    if (params.projectId) {
      await this.prisma.project
        .update({
          where: { id: params.projectId },
          data: { astJson: blocks as any },
        })
        .catch(() => null);
    }

    return { blocks };
  }
}


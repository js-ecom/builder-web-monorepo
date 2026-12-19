import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

export type StorefrontBlockType =
  | "hero"
  | "pi_ad_banner"
  | "product_grid"
  | "faq"
  | "footer";

export interface StorefrontAstBlock {
  id: string;
  type: StorefrontBlockType;
  props: Record<string, any>;
}

export interface GenerateLayoutInput {
  projectId?: string;
  prompt: string;
  discountPct?: number;
  storefrontName?: string;
}

@Injectable()
export class AiBuilderService {
  private readonly logger = new Logger(AiBuilderService.name);

  constructor(private readonly prisma: PrismaService) {}

  async generateStorefrontAst(
    input: GenerateLayoutInput
  ): Promise<{ projectId?: string; blocks: StorefrontAstBlock[] }> {
    const cleanPrompt = (input.prompt || "Pi Network Digital Commerce Store").trim();
    const discountPct = Math.min(
      50,
      Math.max(1, Math.round(input.discountPct ?? 10))
    );
    const ts = Date.now();

    const blocks: StorefrontAstBlock[] = [
      {
        id: `hero_${ts}`,
        type: "hero",
        props: {
          headline:
            input.storefrontName?.trim() || cleanPrompt.slice(0, 72),
          subheadline: `${cleanPrompt} — Instant Pi SDK v2 checkout, HMAC-verified Pi Ad coupons, and PiNet hosting.`,
          ctaLabel: "Shop with Pi",
        },
      },
      {
        id: `pi_ad_${ts + 1}`,
        type: "pi_ad_banner",
        props: {
          slotType: "rewarded",
          discountPct,
          headline: `Watch a Pi Ad to unlock ${discountPct}% off your order`,
          ctaLabel: `Claim ${discountPct}% Off`,
        },
      },
      {
        id: `grid_${ts + 2}`,
        type: "product_grid",
        props: {
          heading: "Featured Pi Storefront Catalog",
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
        id: `faq_${ts + 3}`,
        type: "faq",
        props: {
          heading: "Pi Checkout & Rewards FAQ",
          items: [
            {
              q: "How are Pi Ad reward coupons verified?",
              a: "Each coupon is HMAC-SHA256 signed by the API gateway and single-claimed in Redis before payment approval.",
            },
            {
              q: "Can I export this storefront for offline or PiNet hosting?",
              a: "Yes—export a standalone HTML/AST bundle from Desktop Studio or publish directly to PiNet.",
            },
          ],
        },
      },
      {
        id: `footer_${ts + 4}`,
        type: "footer",
        props: {
          note: "Powered by Pi Network SDK v2 • Multi-Tenant AI Commerce Studio",
        },
      },
    ];

    if (input.projectId) {
      try {
        await this.prisma.project.update({
          where: { id: input.projectId },
          data: { astJson: blocks as any },
        });
      } catch (err: any) {
        this.logger.warn(
          `Skipped saving AST to project ${input.projectId}: ${err?.message || err}`
        );
      }
    }

    return {
      ...(input.projectId ? { projectId: input.projectId } : {}),
      blocks,
    };
  }
}


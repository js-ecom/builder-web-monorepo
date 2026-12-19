import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

export type PlanTier = "FREE" | "PRO" | "ENTERPRISE";

export interface MerchantPlanSpec {
  tier: PlanTier;
  name: string;
  pricePiMonthly: number;
  maxProducts: number;
  maxAiGenerationsPerMonth: number;
  customDomainEnabled: boolean;
  desktopBundleExportEnabled: boolean;
  piAdNetworkSplitPct: number;
}

export const MERCHANT_PLANS: Record<PlanTier, MerchantPlanSpec> = {
  FREE: {
    tier: "FREE",
    name: "Pioneer Starter",
    pricePiMonthly: 0,
    maxProducts: 5,
    maxAiGenerationsPerMonth: 10,
    customDomainEnabled: false,
    desktopBundleExportEnabled: true,
    piAdNetworkSplitPct: 70,
  },
  PRO: {
    tier: "PRO",
    name: "PiNet Merchant Pro",
    pricePiMonthly: 15,
    maxProducts: 100,
    maxAiGenerationsPerMonth: 250,
    customDomainEnabled: true,
    desktopBundleExportEnabled: true,
    piAdNetworkSplitPct: 85,
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    name: "JS Ecommerce Pichain",
    pricePiMonthly: 60,
    maxProducts: 5000,
    maxAiGenerationsPerMonth: 5000,
    customDomainEnabled: true,
    desktopBundleExportEnabled: true,
    piAdNetworkSplitPct: 95,
  },
};

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  listPlans(): MerchantPlanSpec[] {
    return Object.values(MERCHANT_PLANS);
  }

  async getProjectSubscription(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        _count: {
          select: { products: true, orders: true },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project ${projectId} not found`);
    }

    const rawTier = ((project as any).planTier || "FREE").toUpperCase() as PlanTier;
    const plan = MERCHANT_PLANS[rawTier] || MERCHANT_PLANS.FREE;

    return {
      projectId: project.id,
      plan,
      usage: {
        activeProducts: project._count.products,
        remainingProducts: Math.max(0, plan.maxProducts - project._count.products),
        totalOrders: project._count.orders,
      },
    };
  }

  async assertCanAddProduct(projectId: string): Promise<void> {
    const { plan, usage } = await this.getProjectSubscription(projectId);
    if (usage.activeProducts >= plan.maxProducts) {
      throw new ForbiddenException(
        `Plan ${plan.name} allows up to ${plan.maxProducts} SKUs. Upgrade to Pro or Enterprise in Pi to add more.`
      );
    }
  }

  async activatePlanWithPiOrder(params: {
    projectId: string;
    targetTier: PlanTier;
    piPaymentId: string;
  }) {
    const targetPlan = MERCHANT_PLANS[params.targetTier];
    if (!targetPlan) {
      throw new BadRequestException(`Unknown subscription tier: ${params.targetTier}`);
    }

    if (targetPlan.tier === "FREE") {
      const updated = await this.prisma.project.update({
        where: { id: params.projectId },
        data: { planTier: "FREE" } as any,
      });
      return { projectId: updated.id, plan: targetPlan };
    }

    const order = await this.prisma.piOrder.findUnique({
      where: { piPaymentId: params.piPaymentId },
    });

    if (!order || order.projectId !== params.projectId) {
      throw new BadRequestException("Matching PiOrder not found for this project");
    }

    if (order.status !== "COMPLETED") {
      throw new BadRequestException(
        `PiOrder ${params.piPaymentId} must be COMPLETED before activating ${targetPlan.tier}`
      );
    }

    if (Number(order.amountPi) < targetPlan.pricePiMonthly) {
      throw new BadRequestException(
        `Settled amount (${order.amountPi} Pi) is less than ${targetPlan.name} price (${targetPlan.pricePiMonthly} Pi)`
      );
    }

    const updated = await this.prisma.project.update({
      where: { id: params.projectId },
      data: {
        planTier: targetPlan.tier,
      } as any,
    });

    return {
      projectId: updated.id,
      plan: targetPlan,
      activatedByTxid: order.txid,
    };
  }
}


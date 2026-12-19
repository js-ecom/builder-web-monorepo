import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { BillingService, PlanTier } from "./billing.service";

@Controller("billing")
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get("plans")
  getPlans() {
    return { plans: this.billingService.listPlans() };
  }

  @Get("projects/:projectId")
  getProjectBilling(@Param("projectId") projectId: string) {
    return this.billingService.getProjectSubscription(projectId);
  }

  @Post("upgrade")
  upgradeProjectPlan(
    @Body()
    body: {
      projectId: string;
      targetTier: PlanTier;
      piPaymentId: string;
    }
  ) {
    return this.billingService.activatePlanWithPiOrder(body);
  }
}


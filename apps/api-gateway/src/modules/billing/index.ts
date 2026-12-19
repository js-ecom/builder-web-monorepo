// apps/api-gateway/src/modules/billing/index.ts
export { BillingModule } from "./billing.module";
export { BillingController } from "./billing.controller";
export {
  BillingService,
  PlanTier,
  MerchantPlanSpec,
  MERCHANT_PLANS,
} from "./billing.service";


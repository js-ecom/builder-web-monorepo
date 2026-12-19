// apps/api-gateway/src/modules/health/index.ts
export { HealthModule } from "./health.module";
export { HealthController } from "./health.controller";
export {
  HealthService,
  DependencyCheckResult,
  GatewayHealthReport,
} from "./health.service";


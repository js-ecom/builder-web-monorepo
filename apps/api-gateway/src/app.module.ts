import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import {
  AiBuilderModule,
  AuthModule,
  BillingModule,
  ExporterModule,
  HealthModule,
  PiNetworkModule,
  TemplatesModule,
} from "./modules";

@Module({
  imports: [
    PrismaModule,
    HealthModule,
    AuthModule,
    PiNetworkModule,
    AiBuilderModule,
    TemplatesModule,
    BillingModule,
    ExporterModule,
  ],
})
export class AppModule {}


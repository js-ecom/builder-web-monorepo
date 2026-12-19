// apps/api-gateway/src/modules/exporter/exporter.module.ts
import { Module } from "@nestjs/common";
import { ExporterController } from "./exporter.controller";
import { ExporterService } from "./exporter.service";

@Module({
  controllers: [ExporterController],
  providers: [ExporterService],
  exports: [ExporterService],
})
export class ExporterModule {}


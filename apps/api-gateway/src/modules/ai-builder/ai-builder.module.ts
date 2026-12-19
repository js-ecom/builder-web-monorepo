// apps/api-gateway/src/modules/ai-builder/ai-builder.module.ts
import { Module } from "@nestjs/common";
import { AiBuilderController } from "./ai-builder.controller";
import { AiBuilderService } from "./ai-builder.service";

@Module({
  controllers: [AiBuilderController],
  providers: [AiBuilderService],
  exports: [AiBuilderService],
})
export class AiBuilderModule {}


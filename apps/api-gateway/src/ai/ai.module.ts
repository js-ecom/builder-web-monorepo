import { Module } from "@nestjs/common";
import { AiController } from "./ai.controller";
import { AiBuilderService } from "./ai-builder.service";

@Module({
  controllers: [AiController],
  providers: [AiBuilderService],
  exports: [AiBuilderService],
})
export class AiModule {}


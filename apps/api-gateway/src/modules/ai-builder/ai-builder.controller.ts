import { BadRequestException, Body, Controller, Post } from "@nestjs/common";
import { AiBuilderService, GenerateLayoutInput } from "./ai-builder.service";

@Controller()
export class AiBuilderController {
  constructor(private readonly aiBuilderService: AiBuilderService) {}

  @Post("ai-builder/generate-layout")
  async generateFromBuilderRoute(@Body() body: GenerateLayoutInput) {
    if (!body?.prompt || !body.prompt.trim()) {
      throw new BadRequestException("A non-empty prompt is required");
    }
    return this.aiBuilderService.generateStorefrontAst(body);
  }

  @Post("ai/generate-layout")
  async generateFromLegacyAiRoute(@Body() body: GenerateLayoutInput) {
    if (!body?.prompt || !body.prompt.trim()) {
      throw new BadRequestException("A non-empty prompt is required");
    }
    return this.aiBuilderService.generateStorefrontAst(body);
  }
}


import { BadRequestException, Body, Controller, Post } from "@nestjs/common";
import { AiBuilderService } from "./ai-builder.service";

@Controller("ai")
export class AiController {
  constructor(private readonly aiBuilder: AiBuilderService) {}

  @Post("generate-layout")
  async generateLayout(
    @Body()
    body: {
      projectId?: string;
      prompt?: string;
      discountPct?: number;
    }
  ) {
    if (!body?.prompt || !body.prompt.trim()) {
      throw new BadRequestException("A non-empty prompt is required");
    }

    return this.aiBuilder.generateLayout({
      projectId: body.projectId,
      prompt: body.prompt,
      discountPct: body.discountPct,
    });
  }
}


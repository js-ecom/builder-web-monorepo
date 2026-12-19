import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { TemplatesService } from "./templates.service";

@Controller("templates")
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  list(@Query("category") category?: string) {
    return { templates: this.templatesService.listTemplates(category) };
  }

  @Get(":templateId")
  getOne(@Param("templateId") templateId: string) {
    return { template: this.templatesService.getTemplate(templateId) };
  }

  @Post(":templateId/clone")
  clone(
    @Param("templateId") templateId: string,
    @Body() body: { projectId: string }
  ) {
    return this.templatesService.cloneToProject(templateId, body.projectId);
  }
}


import { Controller, Get, Param, Query } from "@nestjs/common";
import { ExporterService } from "./exporter.service";

@Controller("exporter")
export class ExporterController {
  constructor(private readonly exporterService: ExporterService) {}

  @Get("projects/:projectId/bundle")
  async exportBundle(
    @Param("projectId") projectId: string,
    @Query("apiBaseUrl") apiBaseUrl?: string
  ) {
    return this.exporterService.buildProjectBundle(projectId, apiBaseUrl);
  }

  @Get("projects/:projectId/embed")
  async exportGoogleSitesEmbed(
    @Param("projectId") projectId: string,
    @Query("apiBaseUrl") apiBaseUrl?: string
  ) {
    return this.exporterService.buildGoogleSitesEmbedSnippet(
      projectId,
      apiBaseUrl
    );
  }
}


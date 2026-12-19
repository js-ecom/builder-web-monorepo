import { Body, Controller, Get, Param, Post, Put, HttpCode, HttpStatus } from "@nestjs/common";
import { ProjectsService } from "./projects.service";

interface SaveLayoutDto {
  pageSlug?: string;
  title?: string;
  themeConfig: Record<string, any>;
  layoutAst: Array<Record<string, any>>;
  seoConfig?: Record<string, any>;
}

interface CreateProjectDto {
  ownerId: string;
  name: string;
  subdomain: string;
  aiPrompt?: string;
}

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async listProjects() {
    return this.projectsService.listProjects();
  }

  @Get(":projectId")
  async getProject(@Param("projectId") projectId: string) {
    return this.projectsService.getProjectById(projectId);
  }

  @Post()
  async createProject(@Body() dto: CreateProjectDto) {
    return this.projectsService.createProject(dto);
  }

  @Put(":projectId/layout")
  @HttpCode(HttpStatus.OK)
  async saveLayout(@Param("projectId") projectId: string, @Body() dto: SaveLayoutDto) {
    return this.projectsService.saveLayout(projectId, dto);
  }
}


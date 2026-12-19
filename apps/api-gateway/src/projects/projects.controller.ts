import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { ProjectsService } from "./projects.service";

@Controller("projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  async listProjects() {
    return this.projectsService.listProjects();
  }

  @Post()
  async createProject(
    @Body()
    body: {
      name: string;
      slug: string;
      ownerId?: string;
      astJson?: unknown;
    }
  ) {
    return this.projectsService.createProject(body);
  }

  @Get(":projectId")
  async getProject(@Param("projectId") projectId: string) {
    return this.projectsService.getProject(projectId);
  }

  @Patch(":projectId/ast")
  async updateProjectAst(
    @Param("projectId") projectId: string,
    @Body() body: { astJson: unknown }
  ) {
    return this.projectsService.updateProjectAst(projectId, body.astJson);
  }

  @Get(":projectId/orders")
  async listOrders(@Param("projectId") projectId: string) {
    return this.projectsService.listOrders(projectId);
  }

  @Get(":projectId/orders/:orderId")
  async getOrder(
    @Param("projectId") projectId: string,
    @Param("orderId") orderId: string
  ) {
    return this.projectsService.getOrder(projectId, orderId);
  }

  @Get(":projectId/products")
  async listProducts(@Param("projectId") projectId: string) {
    return this.projectsService.listProducts(projectId);
  }

  @Post(":projectId/products")
  async createProduct(
    @Param("projectId") projectId: string,
    @Body()
    body: {
      title: string;
      description?: string;
      pricePi: number;
      inventoryCount?: number;
      imageUrl?: string;
    }
  ) {
    return this.projectsService.createProduct(projectId, body);
  }

  @Patch(":projectId/products/:productId")
  async updateProduct(
    @Param("projectId") projectId: string,
    @Param("productId") productId: string,
    @Body()
    body: {
      inventoryCount?: number;
      pricePi?: number;
      title?: string;
      description?: string;
    }
  ) {
    return this.projectsService.updateProduct(projectId, productId, body);
  }
}


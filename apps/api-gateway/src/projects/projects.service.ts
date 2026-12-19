import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async listProjects() {
    return this.prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { products: true, orders: true },
        },
      },
    });
  }

  async getProject(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        products: { orderBy: { createdAt: "asc" } },
        orders: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });
    if (!project) {
      throw new NotFoundException(`Project ${projectId} not found`);
    }
    return project;
  }

  async createProject(data: {
    name: string;
    slug: string;
    ownerId?: string;
    astJson?: unknown;
  }) {
    return this.prisma.project.create({
      data: {
        name: data.name,
        slug: data.slug,
        ownerId: data.ownerId,
        astJson: (data.astJson as any) ?? [],
      },
    });
  }

  async updateProjectAst(projectId: string, astJson: unknown) {
    const existing = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!existing) {
      throw new NotFoundException(`Project ${projectId} not found`);
    }
    return this.prisma.project.update({
      where: { id: projectId },
      data: { astJson: astJson as any },
    });
  }

  async listOrders(projectId: string) {
    return this.prisma.piOrder.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }

  async getOrder(projectId: string, orderId: string) {
    const order = await this.prisma.piOrder.findFirst({
      where: { id: orderId, projectId },
    });
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found in project ${projectId}`);
    }
    return order;
  }

  async listProducts(projectId: string) {
    return this.prisma.product.findMany({
      where: { projectId },
      orderBy: { createdAt: "asc" },
    });
  }

  async createProduct(
    projectId: string,
    data: {
      title: string;
      description?: string;
      pricePi: number;
      inventoryCount?: number;
      imageUrl?: string;
    }
  ) {
    return this.prisma.product.create({
      data: {
        projectId,
        title: data.title,
        description: data.description,
        pricePi: data.pricePi,
        inventoryCount: Math.max(0, Math.floor(data.inventoryCount ?? 10)),
        imageUrl: data.imageUrl,
      },
    });
  }

  async updateProduct(
    projectId: string,
    productId: string,
    data: { inventoryCount?: number; pricePi?: number; title?: string; description?: string }
  ) {
    const existing = await this.prisma.product.findFirst({
      where: { id: productId, projectId },
    });
    if (!existing) {
      throw new NotFoundException(`Product ${productId} not found in project ${projectId}`);
    }

    return this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(typeof data.inventoryCount === "number"
          ? { inventoryCount: Math.max(0, Math.floor(data.inventoryCount)) }
          : {}),
        ...(typeof data.pricePi === "number" ? { pricePi: data.pricePi } : {}),
        ...(typeof data.title === "string" ? { title: data.title } : {}),
        ...(typeof data.description === "string"
          ? { description: data.description }
          : {}),
      },
    });
  }
}


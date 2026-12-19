import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async listProjects() {
    return this.prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      include: { products: true },
    });
  }

  async getProjectById(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { products: true },
    });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    return project;
  }

  async createProject(dto: {
    ownerId: string;
    name: string;
    subdomain: string;
    aiPrompt?: string;
  }) {
    if (!dto.name?.trim() || !dto.subdomain?.trim()) {
      throw new BadRequestException("Project name and subdomain are required");
    }

    const normalizedSlug = dto.subdomain
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/^-+|-+$/g, "");

    const defaultTheme = {
      primaryColor: "#7C3AED",
      secondaryColor: "#22D3EE",
      bgColor: "#0F172A",
      textColor: "#F8FAFC",
      fontHeading: "Plus Jakarta Sans",
      fontBody: "Inter",
      borderRadius: "12px",
    };

    const initialBlocks = [
      {
        id: `hero-${Date.now()}`,
        type: "HERO_PI",
        props: {
          title: dto.aiPrompt?.trim() || `${dto.name} on PiNet`,
          subtitle: "Instant checkout powered by Pi Network SDK v2.",
          ctaText: "Explore Storefront",
        },
      },
      {
        id: `grid-${Date.now()}`,
        type: "PRODUCT_GRID",
        props: {
          heading: "Featured Products",
          columns: 3,
          showPiPrice: true,
        },
      },
    ];

    return this.prisma.project.create({
      data: {
        ownerId: dto.ownerId,
        name: dto.name.trim(),
        slug: normalizedSlug,
        astJson: {
          themeConfig: defaultTheme,
          pages: [
            {
              title: "Home",
              slug: "/",
              isHome: true,
              layoutAst: initialBlocks,
            },
          ],
        } as any,
      },
      include: { products: true },
    });
  }

  async saveLayout(
    projectId: string,
    dto: {
      pageSlug?: string;
      title?: string;
      themeConfig: Record<string, any>;
      layoutAst: Array<Record<string, any>>;
      seoConfig?: Record<string, any>;
    }
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project ${projectId} not found`);
    }

    const currentAst =
      typeof project.astJson === "object" && project.astJson !== null
        ? (project.astJson as Record<string, any>)
        : {};
    const pages: Array<Record<string, any>> = Array.isArray(currentAst.pages)
      ? [...currentAst.pages]
      : [];

    const slug = dto.pageSlug || "/";
    const idx = pages.findIndex((p) => p.slug === slug);
    const savedPage = {
      id: idx >= 0 && pages[idx].id ? pages[idx].id : `page_${Date.now()}`,
      projectId,
      title: dto.title || (idx >= 0 ? pages[idx].title : "Home"),
      slug,
      isHome: slug === "/",
      layoutAst: dto.layoutAst,
      ...(dto.seoConfig ? { seoConfig: dto.seoConfig } : {}),
      version: (idx >= 0 ? Number(pages[idx].version ?? 1) : 0) + 1,
    };

    if (idx >= 0) {
      pages[idx] = savedPage;
    } else {
      pages.push(savedPage);
    }

    const updatedProject = await this.prisma.project.update({
      where: { id: projectId },
      data: {
        astJson: {
          ...currentAst,
          themeConfig: dto.themeConfig,
          pages,
        } as any,
      },
    });

    return {
      projectId: updatedProject.id,
      themeConfig: dto.themeConfig,
      page: savedPage,
      savedAt: new Date().toISOString(),
    };
  }
}

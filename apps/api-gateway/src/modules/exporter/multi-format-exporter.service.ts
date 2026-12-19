import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import JSZip from "jszip";

export type ExportFormat =
  | "STATIC_HTML_BUNDLE"
  | "GOOGLE_SITES_WIDGET"
  | "NEXTJS_APP"
  | "TAURI_DESKTOP"
  | "REACT_NATIVE_EXPO";

@Injectable()
export class MultiFormatExporterService {
  constructor(private readonly prisma: PrismaService) {}

  async exportProject(projectId: string, format: ExportFormat) {
    const project = await this.prisma.project.findUniqueOrThrow({
      where: { id: projectId },
      include: { products: true },
    });

    const slug = project.slug;
    const zip = new JSZip();

    switch (format) {
      case "STATIC_HTML_BUNDLE":
      case "GOOGLE_SITES_WIDGET":
        zip.file("index.html", this.compileStandalonePiHtml(project, slug));
        break;
      case "NEXTJS_APP":
        zip.file(
          "package.json",
          JSON.stringify(
            { name: slug, dependencies: { next: "15.0.0", react: "19.0.0" } },
            null,
            2
          )
        );
        zip.file("schema.json", JSON.stringify(project, null, 2));
        break;
      case "TAURI_DESKTOP":
        zip.file(
          "src-tauri/tauri.conf.json",
          JSON.stringify(
            { productName: project.name, identifier: `com.pinet.${slug}` },
            null,
            2
          )
        );
        zip.file("dist/index.html", this.compileStandalonePiHtml(project, slug));
        break;
      case "REACT_NATIVE_EXPO":
        zip.file("App.tsx", this.compileReactNativeEntry(project));
        break;
    }

    const archiveBuffer = await zip.generateAsync({ type: "nodebuffer" });
    const bundleUrl = `https://cdn.yourstudio.com/exports/${projectId}/${format.toLowerCase()}.zip`;

    return {
      id: `exp_${Date.now()}`,
      projectId,
      format,
      bundleUrl,
      sizeBytes: archiveBuffer.length,
      createdAt: new Date().toISOString(),
    };
  }

  private compileStandalonePiHtml(project: any, slug: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${project.name} | PiNet Storefront</title>
  <script src="https://sdk.minepi.com/pi-sdk.js"></script>
  <script>Pi.init({ version: "2.0", sandbox: true });</script>
</head>
<body data-slug="${slug}" style="background:#0f172a;color:#fff;font-family:sans-serif;">
  <div id="pi-store-root">${JSON.stringify(project.astJson ?? [])}</div>
</body>
</html>`;
  }

  private compileReactNativeEntry(project: any): string {
    return `import React from 'react';
import { SafeAreaView, Text } from 'react-native';
export default function App() {
  return <SafeAreaView><Text>${project.name} - Pi Mobile Storefront</Text></SafeAreaView>;
}`;
  }
}

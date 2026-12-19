import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { open as openExternal } from "@tauri-apps/plugin-shell";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export async function pickExportDirectory(): Promise<string | null> {
  if (!isTauriRuntime()) {
    return "browser-download";
  }

  const selected = await open({
    directory: true,
    multiple: false,
    title: "Select PiNet Storefront Export Folder",
  });

  if (!selected || Array.isArray(selected)) {
    return null;
  }
  return selected;
}

export async function exportStorefrontToDisk(params: {
  outputDir: string;
  slug: string;
  htmlContent: string;
  astJson: string;
}): Promise<string> {
  if (!isTauriRuntime() || params.outputDir === "browser-download") {
    const blob = new Blob([params.htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${params.slug || "pinet-storefront"}.html`;
    link.click();
    URL.revokeObjectURL(url);
    return `Downloaded ${params.slug}.html`;
  }

  return invoke<string>("export_storefront_bundle", {
    outputDir: params.outputDir,
    slug: params.slug,
    htmlContent: params.htmlContent,
    astJson: params.astJson,
  });
}

export async function openPiNetUrl(url: string): Promise<void> {
  if (isTauriRuntime()) {
    await openExternal(url);
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}


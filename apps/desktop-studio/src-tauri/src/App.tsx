import React, { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export function App() {
  const [prompt, setPrompt] = useState("");
  const [slug, setSlug] = useState("my-pi-store");
  const [status, setStatus] = useState("Ready");
  const [astBlocks, setAstBlocks] = useState<unknown[]>([]);

  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

  const handleGenerateAiLayout = async () => {
    if (!prompt.trim()) return;
    setStatus("Generating storefront AST via AI...");
    try {
      const res = await fetch(`${apiBase}/ai/generate-layout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setAstBlocks(data.blocks || []);
      setStatus(`Generated ${(data.blocks || []).length} storefront sections.`);
    } catch (err: any) {
      setStatus(`API Error: ${err?.message || "Could not reach api-gateway"}`);
    }
  };

  const handleNativeExport = async () => {
    try {
      const selectedDir = await open({ directory: true, multiple: false });
      if (!selectedDir || Array.isArray(selectedDir)) return;

      const htmlContent = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${slug} | PiNet Storefront</title>
  <script src="https://sdk.minepi.com/pi-sdk.js"></script>
</head>
<body>
  <div id="pi-storefront-root"></div>
  <script>window.__PI_STOREFRONT_AST__ = ${JSON.stringify(astBlocks)};</script>
</body>
</html>`;

      const exportedPath = await invoke<string>("export_storefront_bundle", {
        outputDir: selectedDir,
        slug,
        htmlContent,
        astJson: JSON.stringify({ slug, blocks: astBlocks }, null, 2),
      });

      setStatus(`Exported static PiNet bundle to ${exportedPath}`);
    } catch (err: any) {
      setStatus(`Export failed: ${err?.message || String(err)}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col gap-6">
      <header className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold">JS AI E-Commerce Desktop Studio</h1>
          <p className="text-xs text-slate-400">
            Offline AST Studio • Pi SDK v2 Checkout • Multi-OS Bundle Exporter
          </p>
        </div>
        <button
          type="button"
          onClick={handleNativeExport}
          className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-semibold"
        >
          Export Local Bundle
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="Storefront slug"
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm"
        />
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your Pi storefront (e.g., Digital art & NFT gallery priced in Pi)..."
          className="md:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm"
        />
      </section>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleGenerateAiLayout}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
        >
          Generate Storefront with AI
        </button>
        <span className="text-xs text-slate-400">{status}</span>
      </div>

      <pre className="flex-1 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs overflow-auto font-mono">
        {JSON.stringify(astBlocks, null, 2)}
      </pre>
    </div>
  );
}


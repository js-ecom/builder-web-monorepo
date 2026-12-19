"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { STOREFRONT_TEMPLATES } from "@jsweb/templates-kit";

export interface ProjectProductRecord {
  id: string;
  title: string;
  description?: string;
  pricePi: number;
  priceUsd?: number | null;
  inventoryCount?: number;
  images?: string[];
}

function normalizeProductRecords(rawItems: unknown): ProjectProductRecord[] {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.map((item: any, idx: number) => ({
    id: String(item?.id ?? item?.sku ?? `sku_${Date.now()}_${idx}`),
    title: String(item?.title ?? item?.name ?? "Untitled Product"),
    description: item?.description ? String(item.description) : "",
    pricePi: Number(item?.pricePi ?? item?.price_pi ?? 0),
    priceUsd:
      item?.priceUsd !== undefined && item?.priceUsd !== null
        ? Number(item.priceUsd)
        : null,
    inventoryCount: Number(item?.inventoryCount ?? item?.stock ?? 10),
    images: Array.isArray(item?.images) ? item.images : [],
  }));
}

const DEFAULT_PRODUCTS: ProjectProductRecord[] = [
  {
    id: "sku_pi_001",
    title: "PiNet Founder Edition Chronograph",
    description: "Precision timepiece configured for Pi Wallet checkout.",
    pricePi: 3.14,
    priceUsd: 125.0,
    inventoryCount: 25,
    images: [],
  },
  {
    id: "sku_pi_002",
    title: "AI Storefront Extension Pack",
    description: "Includes drag-and-drop commerce blocks and rewarded ad hooks.",
    pricePi: 1.5,
    priceUsd: 49.0,
    inventoryCount: 100,
    images: [],
  },
];

export default function ProjectProductsPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params?.projectId ?? "demo-project";

  const [products, setProducts] = useState<ProjectProductRecord[]>(DEFAULT_PRODUCTS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [pricePi, setPricePi] = useState<string>("3.14");
  const [inventoryCount, setInventoryCount] = useState<string>("20");
  const [imageUrl, setImageUrl] = useState<string>("");

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `${apiBaseUrl}/projects/${encodeURIComponent(projectId)}/products`,
        { credentials: "include" }
      );
      if (res.ok) {
        const payload = await res.json();
        const list = Array.isArray(payload) ? payload : payload?.products;
        setProducts(normalizeProductRecords(list));
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }
    } catch {
      setProducts(DEFAULT_PRODUCTS);
    } finally {
      setIsLoading(false);
    }
  }, [apiBaseUrl, projectId]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const parsedPricePi = Number(pricePi);
    const parsedInventory = Math.max(0, Number.parseInt(inventoryCount, 10) || 0);

    if (!trimmedTitle || !Number.isFinite(parsedPricePi) || parsedPricePi <= 0) {
      setNotice("Enter a valid product title and positive Pi price.");
      return;
    }

    setIsSubmitting(true);
    setNotice(null);

    const newRecord: ProjectProductRecord = {
      id: `sku_${Date.now()}`,
      title: trimmedTitle,
      description: description.trim(),
      pricePi: parsedPricePi,
      inventoryCount: parsedInventory,
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
    };

    try {
      const res = await fetch(
        `${apiBaseUrl}/projects/${encodeURIComponent(projectId)}/products`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(newRecord),
        }
      );

      let created: ProjectProductRecord = newRecord;
      if (res.ok) {
        const saved = await res.json();
        const normalized = normalizeProductRecords([saved?.product ?? saved]);
        if (normalized[0]) {
          created = normalized[0];
        }
      }

      setProducts((prev) => [created, ...prev]);
      setTitle("");
      setDescription("");
      setPricePi("3.14");
      setInventoryCount("20");
      setImageUrl("");
      setNotice(`Added "${created.title}" (π ${created.pricePi}) to ${projectId}.`);
    } catch {
      setProducts((prev) => [newRecord, ...prev]);
      setNotice(`Added "${newRecord.title}" (π ${newRecord.pricePi}) locally to ${projectId}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (skuId: string) => {
    const nextList = products.filter((p) => p.id !== skuId);
    setProducts(nextList);

    try {
      await fetch(
        `${apiBaseUrl}/projects/${encodeURIComponent(projectId)}/products/${encodeURIComponent(skuId)}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      setNotice(`Removed product ${skuId}.`);
    } catch {
      setNotice(`Removed product ${skuId} from view.`);
    }
  };

  const applySampleStarterPreset = () => {
    const starter = STOREFRONT_TEMPLATES[0];
    if (!starter) return;
    setTitle(`${starter.name} Bundle`);
    setDescription(starter.description);
    setPricePi("5.00");
    setInventoryCount("50");
    setNotice(`Loaded preset details from "${starter.name}".`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 lg:p-10 space-y-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="text-xs font-mono text-purple-400">PROJECT: {projectId}</div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">Storefront Products</h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure Pi pricing, inventory counts, and catalog items for PiNet checkout.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={applySampleStarterPreset}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold transition"
          >
            Fill From Template
          </button>
          <Link
            href={`/editor/${encodeURIComponent(projectId)}`}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold transition"
          >
            Back to Editor
          </Link>
        </div>
      </div>

      {notice && (
        <div className="max-w-7xl mx-auto p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 text-sm text-purple-200 flex items-center justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs text-purple-300 hover:text-white ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create Product Form */}
        <form
          onSubmit={handleCreateProduct}
          className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 h-fit"
        >
          <h2 className="text-lg font-bold">Add Product SKU</h2>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. PiNet Wireless Headset"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Product details, delivery info, or Pi reward eligibility..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Price (π)
              </label>
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                value={pricePi}
                onChange={(e) => setPricePi(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Inventory
              </label>
              <input
                type="number"
                min="0"
                value={inventoryCount}
                onChange={(e) => setInventoryCount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Image URL (Optional)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-sm transition disabled:opacity-50"
          >
            {isSubmitting ? "Saving SKU..." : "Save Product"}
          </button>
        </form>

        {/* Product List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Catalog ({products.length})</h2>
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="text-xs text-purple-400 hover:underline"
            >
              Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400">
              No products in this storefront yet. Add your first Pi SKU on the left.
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-base text-white">{item.title}</div>
                    <div className="text-xs font-mono text-slate-500">{item.id}</div>
                    {item.description && (
                      <p className="text-sm text-slate-400">{item.description}</p>
                    )}
                    <div className="text-xs text-slate-400 pt-1">
                      Stock: <span className="font-mono">{item.inventoryCount ?? 0}</span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <div className="text-lg font-extrabold font-mono text-emerald-400">
                      π {Number(item.pricePi).toFixed(4)}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProduct(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const SESSION_TOKEN_KEY = "pinet_builder_session_token";

export default function ProjectSettingsPage() {
  const params = useParams<{ projectid?: string }>();
  const rawProjectId = Array.isArray(params?.projectid)
    ? params.projectid[0]
    : params?.projectid || "pinet-genesis-store";
  const projectId = decodeURIComponent(rawProjectId).trim();

  const [storeName, setStoreName] = useState("PiNet Genesis Storefront");
  const [slug, setSlug] = useState(projectId);
  const [piSandbox, setPiSandbox] = useState(true);
  const [defaultDiscountPct, setDefaultDiscountPct] = useState(10);
  const [couponTtlSeconds, setCouponTtlSeconds] = useState(900);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    setSlug(projectId);
    if (!projectId) return;

    let active = true;
    setLoading(true);

    fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((project) => {
        if (!active || !project) return;
        if (project.name) setStoreName(String(project.name));
        if (project.slug) setSlug(String(project.slug));
        if (project.settings) {
          if (typeof project.settings.piSandbox === "boolean") {
            setPiSandbox(project.settings.piSandbox);
          }
          if (typeof project.settings.defaultDiscountPct === "number") {
            setDefaultDiscountPct(project.settings.defaultDiscountPct);
          }
          if (typeof project.settings.couponTtlSeconds === "number") {
            setCouponTtlSeconds(project.settings.couponTtlSeconds);
          }
        }
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId) return;

    setSaving(true);
    setStatusMessage("");

    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem(SESSION_TOKEN_KEY) || ""
        : "";

    try {
      const res = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            name: storeName.trim(),
            slug: slug.trim() || projectId,
            settings: {
              piSandbox,
              defaultDiscountPct,
              couponTtlSeconds,
            },
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Update returned ${res.status}`);
      }

      setStatusMessage(`Saved settings for project "${projectId}".`);
    } catch (err: any) {
      setStatusMessage(err?.message || "Failed to update project settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-violet-400">
            Project Settings • {projectId}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {loading ? "Loading Project Settings..." : "Storefront & Pi SDK Settings"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/editor/${encodeURIComponent(projectId)}`}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-500"
          >
            ← AST Editor
          </Link>
          <Link
            href={`/editor/${encodeURIComponent(projectId)}/products`}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-500"
          >
            Products
          </Link>
          <Link
            href={`/store/${encodeURIComponent(projectId)}`}
            className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
          >
            Live Storefront →
          </Link>
        </div>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Storefront Name
            </label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              PiNet Slug
            </label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Default Pi Ad Discount (%)
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={defaultDiscountPct}
              onChange={(e) =>
                setDefaultDiscountPct(
                  Math.min(50, Math.max(1, Number(e.target.value) || 10))
                )
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Reward Coupon TTL (seconds)
            </label>
            <input
              type="number"
              min={60}
              max={86400}
              value={couponTtlSeconds}
              onChange={(e) =>
                setCouponTtlSeconds(Number(e.target.value) || 900)
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={piSandbox}
            onChange={(e) => setPiSandbox(e.target.checked)}
            className="rounded border-slate-700 bg-slate-950 text-violet-600"
          />
          Enable Pi SDK v2 Sandbox Mode (`sandbox: true`) for this project
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving Project Settings..." : "Save Project Settings"}
        </button>
      </form>
    </div>
  );
}


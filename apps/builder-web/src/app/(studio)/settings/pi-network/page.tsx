"use client";

import React, { useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function StudioSettingsPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [storeName, setStoreName] = useState("PiNet Genesis Storefront");
  const [piSandbox, setPiSandbox] = useState(true);
  const [defaultDiscountPct, setDefaultDiscountPct] = useState(10);
  const [couponTtlSeconds, setCouponTtlSeconds] = useState(900);
  const [pinetSlug, setPinetSlug] = useState("pinet-genesis-store");

  const [merchantId, setMerchantId] = useState("merchant-genesis");
  const [accessKey, setAccessKey] = useState("");
  const [sessionToken, setSessionToken] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage("");

    try {
      const res = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId.trim())}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
          },
          body: JSON.stringify({
            name: storeName.trim(),
            slug: pinetSlug.trim(),
            settings: {
              piSandbox,
              defaultDiscountPct,
              couponTtlSeconds,
            },
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Settings update returned ${res.status}`);
      }
      setStatusMessage(`Saved settings for project "${projectId}".`);
    } catch (err: any) {
      setStatusMessage(
        err?.message || "Stored local studio preferences (gateway endpoint pending)."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleMerchantLogin(e: React.FormEvent) {
    e.preventDefault();
    setStatusMessage("");
    try {
      const res = await fetch(`${API_BASE}/auth/merchant-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId: merchantId.trim(),
          accessKey: accessKey || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || `Login failed (${res.status})`);
      }
      setSessionToken(data.token || "");
      setStatusMessage(`Authenticated merchant session (${data.merchant?.id}).`);
    } catch (err: any) {
      setStatusMessage(err?.message || "Merchant sign-in failed");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <header className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-white">
          Storefront & Pi SDK Settings
        </h1>
        <p className="text-sm text-slate-400">
          Configure Pi SDK v2 environment flags, rewarded Pi Ad coupon rules, and merchant bearer tokens.
        </p>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Storefront & Pi Network Configuration
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Active Project ID
              </label>
              <input
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                PiNet Slug
              </label>
              <input
                value={pinetSlug}
                onChange={(e) => setPinetSlug(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Storefront Display Name
            </label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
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
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Coupon TTL (seconds)
              </label>
              <input
                type="number"
                min={60}
                max={86400}
                value={couponTtlSeconds}
                onChange={(e) =>
                  setCouponTtlSeconds(Number(e.target.value) || 900)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-300 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={piSandbox}
              onChange={(e) => setPiSandbox(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-violet-600"
            />
            Enable Pi SDK v2 Sandbox Mode (`sandbox: true`)
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving Settings..." : "Save Storefront Settings"}
          </button>
        </form>

        <form
          onSubmit={handleMerchantLogin}
          className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 h-fit"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Merchant Gateway Session
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Merchant ID
            </label>
            <input
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Merchant Portal Key (optional)
            </label>
            <input
              type="password"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              placeholder="MERCHANT_PORTAL_KEY"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-purple-600 py-2 text-xs font-semibold text-white hover:bg-purple-500 cursor-pointer"
          >
            Issue Merchant Session Token
          </button>

          {sessionToken && (
            <div className="rounded-lg bg-slate-950 p-3 text-[11px] font-mono text-emerald-300 break-all">
              {sessionToken}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}


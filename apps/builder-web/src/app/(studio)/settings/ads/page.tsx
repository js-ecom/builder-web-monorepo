"use client";

import React, { useState } from "react";
import { createBlockId, normalizeAstBlocks } from "@jsweb/templates-kit";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function StudioAdSettingsPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [rewardedEnabled, setRewardedEnabled] = useState(true);
  const [interstitialEnabled, setInterstitialEnabled] = useState(false);
  const [slotType, setSlotType] = useState<"rewarded" | "interstitial">(
    "rewarded"
  );
  const [discountPct, setDiscountPct] = useState(10);
  const [bannerHeadline, setBannerHeadline] = useState(
    "Watch a Pi Ad to unlock 10% off your checkout"
  );
  const [ctaLabel, setCtaLabel] = useState("Claim 10% Off");
  const [singleUseEnforced, setSingleUseEnforced] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleInjectBannerIntoAst() {
    if (!projectId.trim()) return;
    setSubmitting(true);
    setStatusMessage("");

    try {
      const projRes = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId.trim())}`
      );
      const currentBlocks = projRes.ok
        ? normalizeAstBlocks((await projRes.json())?.astJson)
        : [];

      const adBlock = {
        id: createBlockId("pi_ad_banner"),
        type: "pi_ad_banner" as const,
        props: {
          slotType,
          discountPct,
          headline: bannerHeadline.trim(),
          ctaLabel: ctaLabel.trim(),
        },
      };

      const existingIdx = currentBlocks.findIndex(
        (b) => b.type === "pi_ad_banner"
      );
      const nextBlocks =
        existingIdx >= 0
          ? currentBlocks.map((b, i) => (i === existingIdx ? adBlock : b))
          : [adBlock, ...currentBlocks];

      const patchRes = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(projectId.trim())}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            astJson: nextBlocks,
            adSettings: {
              rewardedEnabled,
              interstitialEnabled,
              singleUseEnforced,
            },
          }),
        }
      );

      if (!patchRes.ok) {
        throw new Error(`Failed to update AST (${patchRes.status})`);
      }

      setStatusMessage(
        `Synced Pi Ad banner (${discountPct}% ${slotType} coupon) into project "${projectId}".`
      );
    } catch (err: any) {
      setStatusMessage(err?.message || "Could not update storefront Pi Ad block");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <header className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-white">
          Pi Ad Network & Coupon Rules
        </h1>
        <p className="text-sm text-slate-400">
          Configure rewarded Pi Ad placements, HMAC-signed checkout discounts, and storefront banner blocks.
        </p>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Banner & Reward Coupon Configuration
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Project ID
              </label>
              <input
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Ad Slot Type
              </label>
              <select
                value={slotType}
                onChange={(e) =>
                  setSlotType(
                    e.target.value === "interstitial"
                      ? "interstitial"
                      : "rewarded"
                  )
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              >
                <option value="rewarded">Rewarded Ad (Coupon Unlock)</option>
                <option value="interstitial">Interstitial Ad</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Banner Headline
            </label>
            <input
              value={bannerHeadline}
              onChange={(e) => setBannerHeadline(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Discount Percentage (1–50%)
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={discountPct}
                onChange={(e) =>
                  setDiscountPct(
                    Math.min(50, Math.max(1, Number(e.target.value) || 10))
                  )
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                CTA Button Text
              </label>
              <input
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1 text-xs text-slate-300">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rewardedEnabled}
                onChange={(e) => setRewardedEnabled(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-violet-600"
              />
              Enable Rewarded Pi Ads (`Pi.Ads.showAd("rewarded")`)
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={interstitialEnabled}
                onChange={(e) => setInterstitialEnabled(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-violet-600"
              />
              Enable Interstitial Pi Ads on Storefront Transitions
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={singleUseEnforced}
                onChange={(e) => setSingleUseEnforced(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-violet-600"
              />
              Enforce single-use coupon redemption via Redis lock in `PiNetworkService`
            </label>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleInjectBannerIntoAst}
            className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? "Syncing AST..."
              : "Apply Banner to Storefront AST"}
          </button>
        </section>

        <aside className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 h-fit">
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Coupon Verification & Plan Split
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Coupons issued by `/api/pi/ad-reward` carry an HMAC-SHA256 signature tied to `pioneerUid`, `projectId`, `discountPct`, and `expiresAt`, and are consumed atomically during `/api/pi/approve`.
          </p>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">FREE plan revenue share:</span>
              <span className="font-mono text-slate-200">70%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">PRO plan revenue share:</span>
              <span className="font-mono text-violet-300">85%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ENTERPRISE revenue share:</span>
              <span className="font-mono text-emerald-300">95%</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}


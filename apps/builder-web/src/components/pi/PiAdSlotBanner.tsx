"use client";

import React, { useEffect, useState } from "react";
import { PiCommerceExtension } from "@jsweb/pi-sdk-extension";
import { useStorefrontCartStore } from "@/store/useStorefrontCartStore";

interface PiAdSlotBannerProps {
  projectId: string;
  slotType?: "rewarded" | "banner";
  headline?: string;
  ctaLabel?: string;
  discountPct?: number;
  accentColor?: string;
  headingFont?: string;
  borderRadius?: string;
  onRewardUnlocked?: (payload: { discountPct: number; couponCode: string; expiresAt?: string }) => void;
  onStatusChange?: (message: string) => void;
}

const piExt = new PiCommerceExtension();

export function PiAdSlotBanner({
  projectId,
  slotType = "rewarded",
  headline,
  ctaLabel,
  discountPct = 10,
  accentColor = "#7C3AED",
  headingFont,
  borderRadius = "12px",
  onRewardUnlocked,
  onStatusChange,
}: PiAdSlotBannerProps) {
  const [loadingAd, setLoadingAd] = useState(false);

  const setProjectScope = useStorefrontCartStore((s) => s.setProjectScope);
  const coupon = useStorefrontCartStore((s) => s.coupon);
  const applyAdCoupon = useStorefrontCartStore((s) => s.applyAdCoupon);
  const isCouponExpired = useStorefrontCartStore((s) => s.isCouponExpired);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  useEffect(() => {
    setProjectScope(projectId);
  }, [projectId, setProjectScope]);

  const hasActiveCoupon = Boolean(coupon?.code) && !isCouponExpired();
  const effectiveDiscount = hasActiveCoupon ? coupon!.discountPct : discountPct;

  const handleTriggerAd = async () => {
    if (loadingAd || hasActiveCoupon) return;
    setLoadingAd(true);
    onStatusChange?.("Requesting Pi Ad Network slot...");

    try {
      const ready = await piExt.init(true);
      if (!ready) {
        throw new Error("Pi Ads require Pi Browser or PiNet client.");
      }

      const reward = await piExt.triggerRewardedAdForDiscount(apiBaseUrl, projectId);
      if (reward.granted) {
        const couponCode = reward.couponCode || `PI-AD-${discountPct}OFF`;
        const resolvedPct =
          typeof (reward as any).discountPct === "number"
            ? (reward as any).discountPct
            : discountPct;
        const expiresAt =
          typeof (reward as any).expiresAt === "string"
            ? (reward as any).expiresAt
            : undefined;

        applyAdCoupon({
          code: couponCode,
          discountPct: resolvedPct,
          expiresAt,
        });

        onRewardUnlocked?.({ discountPct: resolvedPct, couponCode, expiresAt });
        onStatusChange?.(`Unlocked ${resolvedPct}% Pi Ad discount (${couponCode})!`);
      } else {
        onStatusChange?.("Ad was dismissed before reward completion.");
      }
    } catch (err: any) {
      onStatusChange?.(err?.message || "Unable to load Pi Ad.");
    } finally {
      setLoadingAd(false);
    }
  };

  return (
    <div
      style={{ borderRadius }}
      className="p-5 sm:p-6 border border-purple-400/30 bg-gradient-to-r from-purple-950/50 via-slate-900/70 to-indigo-950/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Pi Ad Network • {slotType}
          </span>
          {hasActiveCoupon && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
              {coupon!.code} ({coupon!.discountPct}% OFF Applied to Cart)
            </span>
          )}
        </div>
        <h3 style={{ fontFamily: headingFont }} className="text-lg sm:text-xl font-bold">
          {headline || `Watch a Pi Ad to unlock ${effectiveDiscount}% off your order`}
        </h3>
      </div>

      <button
        type="button"
        onClick={handleTriggerAd}
        disabled={loadingAd || hasActiveCoupon}
        style={{
          backgroundColor: accentColor,
          borderRadius,
        }}
        className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shadow hover:opacity-90 transition disabled:opacity-60"
      >
        {hasActiveCoupon
          ? `${coupon!.discountPct}% Off Unlocked`
          : loadingAd
            ? "Loading Pi Ad..."
            : ctaLabel || `Claim ${discountPct}% Off`}
      </button>
    </div>
  );
}


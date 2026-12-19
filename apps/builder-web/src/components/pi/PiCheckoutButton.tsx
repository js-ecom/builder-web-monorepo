"use client";

import React, { useEffect, useState } from "react";
import { PiCommerceExtension } from "@jsweb/pi-sdk-extension";
import { useStorefrontCartStore } from "@/store/useStorefrontCartStore";

interface PiCheckoutButtonProps {
  projectId: string;
  /** Optional direct-buy overrides; omit to checkout the active useStorefrontCartStore cart */
  itemTitle?: string;
  amount?: number;
  productId?: string;
  quantity?: number;
  discountPct?: number;
  couponCode?: string | null;
  metadata?: Record<string, unknown>;
  accentColor?: string;
  borderRadius?: string;
  disabled?: boolean;
  clearCartOnSuccess?: boolean;
  onSuccess?: (txid: string) => void;
  onError?: (message: string) => void;
}

const piExt = new PiCommerceExtension();

export function PiCheckoutButton({
  projectId,
  itemTitle,
  amount,
  productId,
  quantity = 1,
  discountPct,
  couponCode,
  metadata = {},
  accentColor = "#7C3AED",
  borderRadius = "12px",
  disabled = false,
  clearCartOnSuccess,
  onSuccess,
  onError,
}: PiCheckoutButtonProps) {
  const [isPaying, setIsPaying] = useState(false);

  const setProjectScope = useStorefrontCartStore((s) => s.setProjectScope);
  const items = useStorefrontCartStore((s) => s.items);
  const storeCoupon = useStorefrontCartStore((s) => s.coupon);
  const isCouponExpired = useStorefrontCartStore((s) => s.isCouponExpired);
  const getSubtotalPi = useStorefrontCartStore((s) => s.getSubtotalPi);
  const getEffectiveDiscountPct = useStorefrontCartStore((s) => s.getEffectiveDiscountPct);
  const getTotalPi = useStorefrontCartStore((s) => s.getTotalPi);
  const clearCart = useStorefrontCartStore((s) => s.clearCart);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  useEffect(() => {
    setProjectScope(projectId);
  }, [projectId, setProjectScope]);

  const isCartCheckout = typeof amount !== "number";
  const activeStoreCoupon = storeCoupon && !isCouponExpired() ? storeCoupon : null;

  const resolvedCouponCode =
    couponCode !== undefined ? couponCode : activeStoreCoupon?.code ?? null;

  const resolvedDiscountPct =
    typeof discountPct === "number"
      ? Math.min(Math.max(discountPct, 0), 90)
      : isCartCheckout
        ? getEffectiveDiscountPct()
        : activeStoreCoupon?.discountPct ?? 0;

  const originalAmountPi = isCartCheckout ? getSubtotalPi() : Math.max(0, amount);

  const effectiveAmount = isCartCheckout
    ? getTotalPi()
    : Number(
        Math.max(0.0001, originalAmountPi * (1 - resolvedDiscountPct / 100)).toFixed(6)
      );

  const resolvedMemoTitle =
    itemTitle ||
    (items.length === 1
      ? `${items[0].title}${items[0].quantity > 1 ? ` x${items[0].quantity}` : ""}`
      : `PiNet Order (${items.reduce((sum, i) => sum + i.quantity, 0)} items)`);

  // Pass single-item productId & quantity so PiNetworkService atomically decrements inventory
  const resolvedProductId =
    productId || (isCartCheckout && items.length === 1 ? items[0].productId : undefined);
  const resolvedQuantity =
    productId ? quantity : isCartCheckout && items.length === 1 ? items[0].quantity : quantity;

  const hasNothingToPay = isCartCheckout ? items.length === 0 || effectiveAmount <= 0 : effectiveAmount <= 0;

  const handleCheckout = async () => {
    if (disabled || isPaying || hasNothingToPay) return;
    setIsPaying(true);

    try {
      const sdkReady = await piExt.init(true);
      if (!sdkReady) {
        throw new Error("Pi SDK unavailable. Open inside Pi Browser or PiNet.");
      }

      const auth = await piExt.signInPioneer(apiBaseUrl);

      await piExt.executeCheckout(
        apiBaseUrl,
        projectId,
        {
          amount: effectiveAmount,
          memo: `${resolvedMemoTitle} (π ${effectiveAmount})`,
          metadata: {
            projectId,
            productId: resolvedProductId,
            quantity: resolvedQuantity,
            itemTitle: resolvedMemoTitle,
            originalAmountPi,
            discountPct: resolvedDiscountPct,
            couponCode: resolvedCouponCode,
            pioneerUid: auth?.piUid,
            ...(isCartCheckout
              ? {
                  cartItems: items.map((i) => ({
                    productId: i.productId,
                    title: i.title,
                    pricePi: i.pricePi,
                    quantity: i.quantity,
                  })),
                }
              : {}),
            ...metadata,
          },
        },
        (txid) => {
          setIsPaying(false);
          const shouldClear = clearCartOnSuccess ?? isCartCheckout;
          if (shouldClear) {
            clearCart();
          }
          onSuccess?.(txid);
        }
      );
    } catch (err: any) {
      setIsPaying(false);
      onError?.(err?.message || "Pi checkout could not be completed.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCheckout}
      disabled={disabled || isPaying || hasNothingToPay}
      style={{
        backgroundColor: accentColor,
        borderRadius,
      }}
      className="px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow hover:opacity-90 active:scale-[0.99] transition disabled:opacity-50 disabled:pointer-events-none inline-flex items-center justify-center gap-2"
    >
      <span>π</span>
      <span>
        {isPaying
          ? "Awaiting Pi Wallet..."
          : `Pay π ${effectiveAmount.toFixed(4).replace(/\.?0+$/, "")}${
              resolvedDiscountPct > 0 ? ` (${resolvedDiscountPct}% off)` : ""
            }`}
      </span>
    </button>
  );
}


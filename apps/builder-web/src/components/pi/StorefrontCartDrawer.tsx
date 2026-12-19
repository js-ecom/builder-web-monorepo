"use client";

import React, { useEffect } from "react";
import { useStorefrontCartStore } from "@/store/useStorefrontCartStore";
import { PiCheckoutButton } from "./PiCheckoutButton";

interface StorefrontCartDrawerProps {
  projectId: string;
  accentColor?: string;
  borderRadius?: string;
  onOrderSuccess?: (txid: string) => void;
  onOrderError?: (message: string) => void;
}

export function StorefrontCartDrawer({
  projectId,
  accentColor = "#7C3AED",
  borderRadius = "12px",
  onOrderSuccess,
  onOrderError,
}: StorefrontCartDrawerProps) {
  const setProjectScope = useStorefrontCartStore((s) => s.setProjectScope);
  const items = useStorefrontCartStore((s) => s.items);
  const coupon = useStorefrontCartStore((s) => s.coupon);
  const isDrawerOpen = useStorefrontCartStore((s) => s.isDrawerOpen);
  const setDrawerOpen = useStorefrontCartStore((s) => s.setDrawerOpen);
  const updateQuantity = useStorefrontCartStore((s) => s.updateQuantity);
  const removeItem = useStorefrontCartStore((s) => s.removeItem);
  const clearCoupon = useStorefrontCartStore((s) => s.clearCoupon);
  const getItemCount = useStorefrontCartStore((s) => s.getItemCount);
  const getSubtotalPi = useStorefrontCartStore((s) => s.getSubtotalPi);
  const getEffectiveDiscountPct = useStorefrontCartStore((s) => s.getEffectiveDiscountPct);
  const getDiscountAmountPi = useStorefrontCartStore((s) => s.getDiscountAmountPi);
  const getTotalPi = useStorefrontCartStore((s) => s.getTotalPi);

  useEffect(() => {
    setProjectScope(projectId);
  }, [projectId, setProjectScope]);

  const itemCount = getItemCount();
  const subtotalPi = getSubtotalPi();
  const discountPct = getEffectiveDiscountPct();
  const discountAmountPi = getDiscountAmountPi();
  const totalPi = getTotalPi();

  return (
    <>
      {/* Floating Cart Pill */}
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        style={{ backgroundColor: accentColor, borderRadius }}
        className="fixed bottom-5 right-5 z-40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg flex items-center gap-2 hover:opacity-95 transition"
      >
        <span>Cart ({itemCount})</span>
        {itemCount > 0 && (
          <span className="px-2 py-0.5 rounded bg-black/25 font-mono">
            π {totalPi.toFixed(4).replace(/\.?0+$/, "")}
          </span>
        )}
      </button>

      {/* Slide-Over Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-slate-950 text-slate-100 border-l border-slate-800 h-full flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold">Your PiNet Cart ({itemCount})</h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-12">
                  Your cart is empty. Add products from the storefront to checkout with Pi.
                </p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.title}</p>
                      <p className="text-xs font-mono text-purple-300">
                        π {(item.pricePi * item.quantity).toFixed(4).replace(/\.?0+$/, "")}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-xs font-mono">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="ml-1 px-2 py-1 rounded bg-red-500/15 text-red-300 text-[11px]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-4 border-t border-slate-800 bg-slate-900/70 space-y-3 text-xs">
                {coupon && discountPct > 0 && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                    <span className="font-mono">
                      Pi Ad Coupon: {coupon.code} (-{discountPct}%)
                    </span>
                    <button
                      type="button"
                      onClick={clearCoupon}
                      className="text-[11px] underline hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono">
                      π {subtotalPi.toFixed(4).replace(/\.?0+$/, "")}
                    </span>
                  </div>
                  {discountPct > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Pi Ad Reward ({discountPct}% off)</span>
                      <span className="font-mono">
                        -π {discountAmountPi.toFixed(4).replace(/\.?0+$/, "")}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-800">
                    <span>Total Due</span>
                    <span className="font-mono text-purple-300">
                      π {totalPi.toFixed(4).replace(/\.?0+$/, "")}
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <PiCheckoutButton
                    projectId={projectId}
                    accentColor={accentColor}
                    borderRadius={borderRadius}
                    onSuccess={(txid) => {
                      setDrawerOpen(false);
                      onOrderSuccess?.(txid);
                    }}
                    onError={onOrderError}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}


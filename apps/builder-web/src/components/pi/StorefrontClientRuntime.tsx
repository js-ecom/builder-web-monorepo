"use client";

import React, { useState } from "react";
import { PiCommerceExtension } from "@jsweb/pi-sdk-extension";
import type { LayoutBlock, ThemeTokens } from "@/types/builder";

export interface SerializedProduct {
  id: string;
  title: string;
  description: string;
  pricePi: number;
  priceUsd: number | null;
  inventoryCount: number;
  images: string[];
}

interface StorefrontClientRuntimeProps {
  projectId: string;
  projectName: string;
  blocks: LayoutBlock[];
  products: SerializedProduct[];
  theme: ThemeTokens;
  piAdsEnabled: boolean;
  rewardedDiscountPct: number;
  aiAdConfig: Record<string, any> | null;
}

const piExt = new PiCommerceExtension();

export function StorefrontClientRuntime({
  projectId,
  projectName,
  blocks,
  products,
  theme,
  piAdsEnabled,
  rewardedDiscountPct,
  aiAdConfig,
}: StorefrontClientRuntimeProps) {
  const [pioneerUser, setPioneerUser] = useState<{ uid: string; username: string } | null>(null);
  const [activeDiscountPct, setActiveDiscountPct] = useState<number>(0);
  const [unlockedCoupon, setUnlockedCoupon] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const handleConnectPioneer = async () => {
    try {
      await piExt.init(true);
      const result = await piExt.signInPioneer(apiBaseUrl);
      if (result?.piUsername) {
        setPioneerUser({ uid: result.piUid, username: result.piUsername });
      }
    } catch (err: any) {
      setTxStatus(err.message || "Please open this storefront in Pi Browser.");
    }
  };

  const handleWatchRewardedAd = async () => {
    try {
      setTxStatus("Loading Pi Rewarded Ad...");
      const reward = await piExt.triggerRewardedAdForDiscount(apiBaseUrl, projectId);
      if (reward.granted) {
        setActiveDiscountPct(rewardedDiscountPct);
        setUnlockedCoupon(reward.couponCode || `PI-${rewardedDiscountPct}OFF`);
        setTxStatus(`Unlocked ${rewardedDiscountPct}% Pi Ad discount!`);
      } else {
        setTxStatus("Ad closed before completion. Watch full ad to claim discount.");
      }
    } catch {
      setTxStatus("Pi Ads unavailable outside Pi Browser.");
    }
  };

  const handleBuyWithPi = async (product: SerializedProduct) => {
    setIsProcessing(product.id);
    setTxStatus(null);

    try {
      await piExt.init(true);
      if (!pioneerUser) {
        const authRes = await piExt.signInPioneer(apiBaseUrl);
        if (authRes?.piUsername) {
          setPioneerUser({ uid: authRes.piUid, username: authRes.piUsername });
        }
      }

      const discountedPrice = Number(
        (product.pricePi * (1 - activeDiscountPct / 100)).toFixed(6)
      );

      await piExt.executeCheckout(
        apiBaseUrl,
        projectId,
        {
          amount: discountedPrice,
          memo: `${projectName}: ${product.title}`,
          metadata: {
            projectId,
            productId: product.id,
            coupon: unlockedCoupon,
          },
        },
        (txid) => {
          setTxStatus(`Order confirmed on Pi Blockchain! TX: ${txid.slice(0, 12)}...`);
          setIsProcessing(null);
        }
      );
    } catch (err: any) {
      setTxStatus(err.message || "Checkout failed. Ensure Pi Browser is active.");
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Status Toast & Connected Pioneer Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-4">
        {txStatus ? (
          <div className="px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/40 text-sm">
            {txStatus}
          </div>
        ) : (
          <div />
        )}

        <button
          onClick={handleConnectPioneer}
          style={{
            backgroundColor: pioneerUser ? "rgba(255,255,255,0.1)" : theme.primaryColor,
            borderRadius: theme.borderRadius,
          }}
          className="px-4 py-2 text-sm font-semibold shadow-sm hover:opacity-90 transition"
        >
          {pioneerUser ? `@${pioneerUser.username}` : "Connect Pi Wallet"}
        </button>
      </div>

      {/* Dynamic JSON AST Section Renderer */}
      {blocks.map((block) => {
        switch (block.type) {
          case "HERO_PI":
            return (
              <section key={block.id} className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-center">
                <h1
                  style={{ fontFamily: theme.fontHeading }}
                  className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-4"
                >
                  {block.props.title || `Welcome to ${projectName}`}
                </h1>
                <p className="max-w-2xl mx-auto text-lg opacity-80 mb-8">
                  {block.props.subtitle ||
                    "Instant decentralized e-commerce powered by Pi Network."}
                </p>
                <a
                  href="#catalog"
                  style={{
                    backgroundColor: theme.primaryColor,
                    borderRadius: theme.borderRadius,
                  }}
                  className="inline-block px-7 py-3.5 font-semibold text-white shadow-lg hover:opacity-95 transition"
                >
                  {block.props.ctaText || "Explore Store"}
                </a>
              </section>
            );

          case "PI_AD_REWARD_BANNER":
            if (!piAdsEnabled) return null;
            return (
              <section key={block.id} className="max-w-5xl mx-auto px-4 sm:px-6">
                <div
                  style={{ borderRadius: theme.borderRadius }}
                  className="p-6 border border-purple-400/30 bg-gradient-to-r from-purple-900/40 to-indigo-900/40 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-xs uppercase tracking-wider font-bold text-purple-300">
                      Pi Ad Network Bonus
                    </span>
                    <h2 style={{ fontFamily: theme.fontHeading }} className="text-xl font-bold mt-1">
                      {aiAdConfig?.headline ||
                        block.props.label ||
                        `Watch a short Pi Ad to unlock ${rewardedDiscountPct}% off!`}
                    </h2>
                  </div>
                  <button
                    onClick={handleWatchRewardedAd}
                    disabled={activeDiscountPct > 0}
                    style={{
                      backgroundColor: theme.primaryColor,
                      borderRadius: theme.borderRadius,
                    }}
                    className="px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap disabled:opacity-60"
                  >
                    {activeDiscountPct > 0
                      ? `${activeDiscountPct}% Discount Active`
                      : aiAdConfig?.cta || "Watch Ad & Claim"}
                  </button>
                </div>
              </section>
            );

          case "PRODUCT_GRID":
            return (
              <section
                id="catalog"
                key={block.id}
                className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 style={{ fontFamily: theme.fontHeading }} className="text-2xl font-bold">
                    {block.props.heading || "Featured Products"}
                  </h2>
                  {activeDiscountPct > 0 && (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {activeDiscountPct}% Pi Ad Discount Applied
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => {
                    const finalPi = Number(
                      (product.pricePi * (1 - activeDiscountPct / 100)).toFixed(4)
                    );

                    return (
                      <div
                        key={product.id}
                        style={{ borderRadius: theme.borderRadius }}
                        className="border border-white/10 bg-white/5 overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-video bg-black/30 flex items-center justify-center overflow-hidden">
                            {product.images[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xs opacity-40">No Product Image</span>
                            )}
                          </div>
                          <div className="p-5">
                            <h3
                              style={{ fontFamily: theme.fontHeading }}
                              className="text-lg font-bold"
                            >
                              {product.title}
                            </h3>
                            <p className="text-sm opacity-75 mt-1 line-clamp-2">
                              {product.description}
                            </p>
                          </div>
                        </div>

                        <div className="p-5 pt-0 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xl font-extrabold">π {finalPi}</div>
                            {activeDiscountPct > 0 && (
                              <div className="text-xs line-through opacity-50">
                                π {product.pricePi}
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => handleBuyWithPi(product)}
                            disabled={isProcessing === product.id || product.inventoryCount <= 0}
                            style={{
                              backgroundColor: theme.primaryColor,
                              borderRadius: theme.borderRadius,
                            }}
                            className="px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                          >
                            {product.inventoryCount <= 0
                              ? "Out of Stock"
                              : isProcessing === product.id
                                ? "Awaiting Pi..."
                                : "Pay with Pi"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );

          case "TRUST_BADGES":
            return (
              <section key={block.id} className="max-w-7xl mx-auto px-4 sm:px-6">
                <div
                  style={{ borderRadius: theme.borderRadius }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 border border-white/10 bg-white/5 text-center text-sm"
                >
                  <div>
                    <strong className="block text-base mb-1">Pi Blockchain Settlement</strong>
                    <span className="opacity-75">Verifiable on-chain transactions via Pi SDK v2</span>
                  </div>
                  <div>
                    <strong className="block text-base mb-1">PiNet Ready</strong>
                    <span className="opacity-75">Accessible inside Pi Browser & external web</span>
                  </div>
                  <div>
                    <strong className="block text-base mb-1">AI-Curated Catalog</strong>
                    <span className="opacity-75">Dynamic storefront optimization & rewards</span>
                  </div>
                </div>
              </section>
            );

          case "FOOTER":
            return (
              <footer
                key={block.id}
                className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 border-t border-white/10 text-center text-xs opacity-60"
              >
                © {new Date().getFullYear()} {projectName} • Powered by Pi Network & PiNet
              </footer>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}


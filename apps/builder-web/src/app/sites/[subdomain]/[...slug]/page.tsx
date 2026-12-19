"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  STOREFRONT_TEMPLATES,
  StorefrontAstBlock,
  cloneTemplateBlocks,
  normalizeAstBlocks,
} from "@jsweb/templates-kit";
import { StorefrontAstRenderer } from "@jsweb/ui-blocks";
import { PiSdkExtensionClient, PioneerUser } from "@jsweb/pi-sdk-extension";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function filterBlocksForRoute(
  blocks: StorefrontAstBlock[],
  routeSegments: string[]
): StorefrontAstBlock[] {
  if (routeSegments.length === 0) return blocks;
  const primary = routeSegments[0].toLowerCase();

  if (primary === "products" || primary === "shop" || primary === "catalog") {
    const matched = blocks.filter(
      (b) => b.type === "product_grid" || b.type === "pi_ad_banner" || b.type === "footer"
    );
    return matched.length > 0 ? matched : blocks;
  }

  if (primary === "rewards" || primary === "ads" || primary === "coupons") {
    const matched = blocks.filter(
      (b) => b.type === "pi_ad_banner" || b.type === "product_grid" || b.type === "footer"
    );
    return matched.length > 0 ? matched : blocks;
  }

  if (primary === "faq" || primary === "help" || primary === "support") {
    const matched = blocks.filter((b) => b.type === "faq" || b.type === "footer");
    return matched.length > 0 ? matched : blocks;
  }

  return blocks;
}

export default function SubdomainCatchAllPage() {
  const params = useParams<{ subdomain?: string; slug?: string | string[] }>();

  const subdomain = decodeURIComponent(
    Array.isArray(params?.subdomain)
      ? params.subdomain[0]
      : params?.subdomain || "pinet-genesis-store"
  ).trim();

  const routeSegments = useMemo(() => {
    const raw = params?.slug;
    if (!raw) return [];
    return (Array.isArray(raw) ? raw : [raw])
      .map((seg) => decodeURIComponent(seg).trim())
      .filter(Boolean);
  }, [params?.slug]);

  const [blocks, setBlocks] = useState<StorefrontAstBlock[]>(() =>
    cloneTemplateBlocks(STOREFRONT_TEMPLATES[0])
  );
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [pioneer, setPioneer] = useState<PioneerUser | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const piClient = useMemo(
    () =>
      new PiSdkExtensionClient({
        apiBaseUrl: API_BASE,
        projectId: subdomain,
        sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX !== "false",
      }),
    [subdomain]
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/projects/${encodeURIComponent(subdomain)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((project) => {
        if (!active) return;
        const parsed = normalizeAstBlocks(project?.astJson);
        if (parsed.length > 0) {
          setBlocks(parsed);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [subdomain]);

  const visibleBlocks = useMemo(
    () => filterBlocksForRoute(blocks, routeSegments),
    [blocks, routeSegments]
  );

  const subPathLabel =
    routeSegments.length > 0 ? `/${routeSegments.join("/")}` : "/";

  async function handleConnectPi() {
    setStatusMessage("");
    try {
      const user = await piClient.authenticate(["username", "payments"]);
      setPioneer(user);
      setStatusMessage(`Authenticated Pioneer @${user.username}`);
    } catch (err: any) {
      setStatusMessage(
        err?.message || "Pi SDK sign-in requires the Pi Browser environment"
      );
    }
  }

  async function handleClaimReward(requestedPct: number) {
    setStatusMessage("");
    try {
      const coupon = await piClient.requestRewardedAdCoupon(requestedPct);
      setDiscountPct(coupon.discountPct);
      setStatusMessage(
        `Applied coupon ${coupon.code} (${coupon.discountPct}% off)`
      );
    } catch (err: any) {
      setStatusMessage(err?.message || "Failed to claim rewarded Pi Ad coupon");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-violet-400">
            {subdomain} • Route {subPathLabel}
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href={`/sites/${encodeURIComponent(subdomain)}`}
              className="rounded-md bg-slate-900 border border-slate-800 px-2.5 py-1 text-slate-300 hover:border-violet-500"
            >
              Overview
            </Link>
            <Link
              href={`/sites/${encodeURIComponent(subdomain)}/products`}
              className="rounded-md bg-slate-900 border border-slate-800 px-2.5 py-1 text-slate-300 hover:border-violet-500"
            >
              Products
            </Link>
            <Link
              href={`/sites/${encodeURIComponent(subdomain)}/rewards`}
              className="rounded-md bg-slate-900 border border-slate-800 px-2.5 py-1 text-slate-300 hover:border-violet-500"
            >
              Pi Ad Rewards
            </Link>
            <Link
              href={`/sites/${encodeURIComponent(subdomain)}/faq`}
              className="rounded-md bg-slate-900 border border-slate-800 px-2.5 py-1 text-slate-300 hover:border-violet-500"
            >
              FAQ
            </Link>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleConnectPi}
          className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
        >
          {pioneer ? `@${pioneer.username}` : "Connect Pi Browser"}
        </button>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <StorefrontAstRenderer
        blocks={visibleBlocks}
        handlers={{
          activeDiscountPct: discountPct,
          onClaimAdReward: handleClaimReward,
          onSelectProduct: (product) => {
            piClient.startCheckout({
              productId: product.id,
              title: product.title,
              amount: product.pricePi,
              callbacks: {
                onApproved: (paymentId) =>
                  setStatusMessage(`Payment ${paymentId} approved on server.`),
                onCompleted: (paymentId, txid) => {
                  setDiscountPct(0);
                  setStatusMessage(
                    `Order completed (${paymentId}) • txid: ${txid}`
                  );
                },
                onError: (err) => setStatusMessage(err.message),
              },
            });
          },
        }}
      />
    </div>
  );
}


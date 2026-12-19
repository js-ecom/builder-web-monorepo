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

export default function SubdomainStorefrontPage() {
  const params = useParams<{ subdomain: string }>();
  const rawSubdomain = Array.isArray(params?.subdomain)
    ? params.subdomain[0]
    : params?.subdomain || "pinet-genesis-store";
  const subdomain = decodeURIComponent(rawSubdomain).trim();

  const [blocks, setBlocks] = useState<StorefrontAstBlock[]>(() =>
    cloneTemplateBlocks(STOREFRONT_TEMPLATES[0])
  );
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [pioneer, setPioneer] = useState<PioneerUser | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [loadingProject, setLoadingProject] = useState<boolean>(true);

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
    setLoadingProject(true);

    fetch(`${API_BASE}/projects/${encodeURIComponent(subdomain)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((project) => {
        if (!active) return;
        const parsed = normalizeAstBlocks(project?.astJson);
        if (parsed.length > 0) {
          setBlocks(parsed);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoadingProject(false);
      });

    return () => {
      active = false;
    };
  }, [subdomain]);

  async function handleAuthenticate() {
    setStatusMessage("");
    try {
      const user = await piClient.authenticate(["username", "payments"]);
      setPioneer(user);
      setStatusMessage(`Connected Pi Browser as @${user.username}`);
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
        `Applied Pi Ad coupon ${coupon.code} (${coupon.discountPct}% off)`
      );
    } catch (err: any) {
      setStatusMessage(err?.message || "Failed to claim rewarded Pi Ad coupon");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-0.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-violet-400">
            PiNet Subdomain • {subdomain}
          </div>
          <h1 className="text-xl font-bold text-white">
            {loadingProject
              ? "Loading Storefront AST..."
              : `${subdomain} Storefront`}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/sites"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-500"
          >
            All Sites
          </Link>
          <button
            type="button"
            onClick={handleAuthenticate}
            className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
          >
            {pioneer ? `@${pioneer.username}` : "Connect Pi Browser"}
          </button>
        </div>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <StorefrontAstRenderer
        blocks={blocks}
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
                    `Order settled (${paymentId}) • txid: ${txid}`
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


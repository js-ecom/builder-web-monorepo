"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  STOREFRONT_TEMPLATES,
  StorefrontAstBlock,
  cloneTemplateBlocks,
  normalizeAstBlocks,
} from "@jsweb/templates-kit";
import { StorefrontAstRenderer } from "@jsweb/ui-blocks";
import { PiSdkExtensionClient } from "@jsweb/pi-sdk-extension";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function LiveStorefrontPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = Array.isArray(params?.projectId)
    ? params.projectId[0]
    : params?.projectId || "pinet-genesis-store";

  const [blocks, setBlocks] = useState<StorefrontAstBlock[]>(() =>
    cloneTemplateBlocks(STOREFRONT_TEMPLATES[0])
  );
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [status, setStatus] = useState<string>("");

  const piClient = useMemo(
    () =>
      new PiSdkExtensionClient({
        apiBaseUrl: API_BASE,
        projectId,
        sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX !== "false",
      }),
    [projectId]
  );

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((proj) => {
        if (!active || !proj?.astJson) return;
        const parsed = normalizeAstBlocks(proj.astJson);
        if (parsed.length > 0) setBlocks(parsed);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [projectId]);

  async function handleClaimReward(requestedPct: number) {
    try {
      const coupon = await piClient.requestRewardedAdCoupon(requestedPct);
      setDiscountPct(coupon.discountPct);
      setStatus(`Coupon ${coupon.code} active (-${coupon.discountPct}%).`);
    } catch (err: any) {
      setStatus(err?.message || "Unable to claim Pi Ad coupon");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="text-xs font-mono text-slate-400">
          Storefront: {projectId}
        </div>
        <button
          type="button"
          onClick={async () => {
            try {
              const user = await piClient.authenticate();
              setStatus(`Authenticated Pioneer @${user.username}`);
            } catch (err: any) {
              setStatus(err?.message || "Pi authentication failed");
            }
          }}
          className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
        >
          Connect Pi Browser
        </button>
      </div>

      {status && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs text-violet-200">
          {status}
        </div>
      )}

      <StorefrontAstRenderer
        blocks={blocks}
        handlers={{
          activeDiscountPct: discountPct,
          onClaimAdReward: handleClaimReward,
          onSelectProduct: (item) => {
            piClient.startCheckout({
              productId: item.id,
              title: item.title,
              amount: item.pricePi,
              callbacks: {
                onApproved: (paymentId) =>
                  setStatus(`Payment ${paymentId} approved by server.`),
                onCompleted: (paymentId, txid) => {
                  setDiscountPct(0);
                  setStatus(`Order completed (${paymentId}) • txid: ${txid}`);
                },
                onError: (err) => setStatus(err.message),
              },
            });
          },
        }}
      />
    </div>
  );
}


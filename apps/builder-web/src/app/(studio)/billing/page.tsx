"use client";

import React, { useEffect, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

interface PlanSpec {
  tier: "FREE" | "PRO" | "ENTERPRISE";
  name: string;
  pricePiMonthly: number;
  maxProducts: number;
  maxAiGenerationsPerMonth: number;
  customDomainEnabled: boolean;
  piAdNetworkSplitPct: number;
}

export default function StudioBillingPage() {
  const [plans, setPlans] = useState<PlanSpec[]>([]);
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [activeTier, setActiveTier] = useState<string>("FREE");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/billing/plans`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.plans)) setPlans(data.plans);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!projectId.trim()) return;
    fetch(`${API_BASE}/billing/projects/${encodeURIComponent(projectId.trim())}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.plan?.tier) setActiveTier(data.plan.tier);
      })
      .catch(() => null);
  }, [projectId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Merchant Subscription Plans
          </h1>
          <p className="text-sm text-slate-400">
            Scale SKU limits, AI storefront generations, and Pi Ad revenue share.
          </p>
        </div>

        <input
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          placeholder="projectId"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
        />
      </header>

      {message && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = activeTier === plan.tier;
          return (
            <div
              key={plan.tier}
              className={`rounded-2xl border p-5 flex flex-col justify-between space-y-5 ${
                isCurrent
                  ? "border-violet-500 bg-slate-900"
                  : "border-slate-800 bg-slate-900/70"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                    {plan.tier}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-emerald-950 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Current Plan
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-white">{plan.name}</h2>
                <div className="text-2xl font-extrabold text-purple-300 font-mono">
                  {plan.pricePiMonthly === 0
                    ? "Free"
                    : `π ${plan.pricePiMonthly} / mo`}
                </div>

                <ul className="space-y-1.5 text-xs text-slate-300 pt-2">
                  <li>• Up to {plan.maxProducts} active SKUs</li>
                  <li>• {plan.maxAiGenerationsPerMonth} AI layouts / month</li>
                  <li>• {plan.piAdNetworkSplitPct}% Pi Ad Network revenue share</li>
                  <li>
                    • Custom PiNet domain:{" "}
                    {plan.customDomainEnabled ? "Included" : "Pro & Enterprise"}
                  </li>
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() =>
                  setMessage(
                    `Initiate a π ${plan.pricePiMonthly} Pi SDK payment for ${projectId}, then POST the completed piPaymentId to /api/billing/upgrade.`
                  )
                }
                className="w-full rounded-lg bg-violet-600 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-40 cursor-pointer"
              >
                {isCurrent ? "Active Tier" : `Select ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}


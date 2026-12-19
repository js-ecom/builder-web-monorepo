"use client";

import { useState } from "react";

type TimeRange = "24h" | "7d" | "30d";

const METRICS_BY_RANGE: Record<
  TimeRange,
  {
    piVolume: string;
    ordersCount: number;
    adRewardsClaimed: number;
    conversionRate: string;
    recentEvents: { id: string; label: string; amount: string; status: string }[];
  }
> = {
  "24h": {
    piVolume: "π 1,420.50",
    ordersCount: 84,
    adRewardsClaimed: 39,
    conversionRate: "4.8%",
    recentEvents: [
      { id: "tx-904", label: "Pioneer Genesis Pass", amount: "π 5.00", status: "Completed" },
      { id: "ad-318", label: "Rewarded Pi Ad Coupon (10%)", amount: "-10%", status: "Redeemed" },
      { id: "tx-903", label: "PiNet Creator UI Pack", amount: "π 12.00", status: "Completed" },
    ],
  },
  "7d": {
    piVolume: "π 9,845.25",
    ordersCount: 542,
    adRewardsClaimed: 264,
    conversionRate: "5.4%",
    recentEvents: [
      { id: "tx-812", label: "Pi Node Limited Edition", amount: "π 25.00", status: "Completed" },
      { id: "ad-279", label: "Rewarded Pi Ad Coupon (15%)", amount: "-15%", status: "Redeemed" },
      { id: "tx-801", label: "Pioneer Genesis Pass", amount: "π 5.00", status: "Completed" },
    ],
  },
  "30d": {
    piVolume: "π 41,290.00",
    ordersCount: 2190,
    adRewardsClaimed: 1120,
    conversionRate: "5.9%",
    recentEvents: [
      { id: "tx-410", label: "Merchant Pro Starter Kit", amount: "π 10.00", status: "Completed" },
      { id: "ad-190", label: "Rewarded Pi Ad Coupon (10%)", amount: "-10%", status: "Redeemed" },
      { id: "tx-395", label: "Pi Node Limited Edition", amount: "π 25.00", status: "Completed" },
    ],
  },
};

export default function AnalyticsPage() {
  const [range, setRange] = useState<TimeRange>("7d");
  const current = METRICS_BY_RANGE[range];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-6 space-y-6">
      {/* Header & Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Storefront Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time telemetry for Pi transactions, ad rewards, and conversion rates.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold">
          {(["24h", "7d", "30d"] as TimeRange[]).map((item) => {
            const active = range === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setRange(item)}
                className={
                  active
                    ? "px-3 py-1.5 rounded-lg bg-violet-600 text-white"
                    : "px-3 py-1.5 rounded-lg text-slate-300 hover:text-white"
                }
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
          <div className="text-xs text-slate-400">Pi Settlement Volume</div>
          <div className="text-2xl font-bold text-violet-300 mt-1">{current.piVolume}</div>
        </div>
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
          <div className="text-xs text-slate-400">Completed Orders</div>
          <div className="text-2xl font-bold mt-1">{current.ordersCount}</div>
        </div>
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
          <div className="text-xs text-slate-400">Rewarded Pi Ads Claimed</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{current.adRewardsClaimed}</div>
        </div>
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
          <div className="text-xs text-slate-400">Storefront Conversion</div>
          <div className="text-2xl font-bold mt-1">{current.conversionRate}</div>
        </div>
      </div>

      {/* Activity Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 text-sm font-semibold">
          Recent Pi Payment &amp; Reward Events ({range})
        </div>
        <div className="divide-y divide-slate-800 text-sm">
          {current.recentEvents.map((ev) => (
            <div key={ev.id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-slate-400 mr-2">{ev.id}</span>
                <span className="font-medium">{ev.label}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-violet-300">{ev.amount}</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-emerald-300">
                  {ev.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


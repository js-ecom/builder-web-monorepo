"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  STOREFRONT_TEMPLATES,
  cloneTemplateBlocks,
} from "@jsweb/templates-kit";
import { PiSdkExtensionClient, PioneerUser } from "@jsweb/pi-sdk-extension";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const SESSION_TOKEN_KEY = "pinet_builder_session_token";

function slugifyStoreName(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "pinet-merchant-store"
  );
}

export default function AuthRegisterPage() {
  const router = useRouter();
  const [merchantName, setMerchantName] = useState("");
  const [email, setEmail] = useState("");
  const [storeName, setStoreName] = useState("My PiNet Storefront");
  const [customSlug, setCustomSlug] = useState("");
  const [starterTemplateId, setStarterTemplateId] = useState(
    STOREFRONT_TEMPLATES[0].id
  );
  const [accessKey, setAccessKey] = useState("");
  const [pioneer, setPioneer] = useState<PioneerUser | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const resolvedSlug = customSlug.trim()
    ? slugifyStoreName(customSlug)
    : slugifyStoreName(storeName);

  const piClient = useMemo(
    () =>
      new PiSdkExtensionClient({
        apiBaseUrl: API_BASE,
        projectId: resolvedSlug,
        sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX !== "false",
      }),
    [resolvedSlug]
  );

  async function handleLinkPiAccount() {
    setStatusMessage("");
    try {
      const user = await piClient.authenticate(["username", "payments"]);
      setPioneer(user);
      if (!merchantName.trim()) {
        setMerchantName(user.username);
      }
      setStatusMessage(`Linked Pi Pioneer @${user.username} (${user.uid}).`);
    } catch (err: any) {
      setStatusMessage(
        err?.message ||
          "Pi Browser not detected—you can still register your merchant workspace and link Pi later."
      );
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !storeName.trim()) {
      setStatusMessage("Business email and storefront name are required.");
      return;
    }

    setSubmitting(true);
    setStatusMessage("");

    try {
      const merchantId =
        pioneer?.uid ||
        `merchant_${slugifyStoreName(merchantName || email.split("@")[0])}`;

      const authRes = await fetch(`${API_BASE}/auth/merchant-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId,
          email: email.trim(),
          accessKey: accessKey || undefined,
        }),
      });

      const authData = await authRes.json();
      if (!authRes.ok) {
        throw new Error(
          authData?.message || `Merchant registration failed (${authRes.status})`
        );
      }

      const token: string = authData.token || "";
      if (token && typeof window !== "undefined") {
        window.localStorage.setItem(SESSION_TOKEN_KEY, token);
      }

      const selectedTemplate =
        STOREFRONT_TEMPLATES.find((t) => t.id === starterTemplateId) ??
        STOREFRONT_TEMPLATES[0];

      await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: storeName.trim(),
          slug: resolvedSlug,
          ownerId: merchantId,
          planTier: "FREE",
          astJson: cloneTemplateBlocks(selectedTemplate),
        }),
      }).catch(() => null);

      setStatusMessage(
        `Registered ${email.trim()} and initialized storefront "${resolvedSlug}". Redirecting...`
      );
      router.push("/");
    } catch (err: any) {
      setStatusMessage(err?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Create Merchant Account
          </h1>
          <p className="text-sm text-slate-400">
            Provision a multi-tenant Pi Network storefront on the Pioneer Starter (FREE) tier.
          </p>
        </div>

        <Link
          href="/login"
          className="text-xs font-semibold text-violet-400 hover:text-violet-300"
        >
          Already registered? Sign in →
        </Link>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <form
        onSubmit={handleRegister}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Merchant / Brand Name
            </label>
            <input
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              placeholder="Aether Digital Goods"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Merchant Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@pinet.store"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Initial Storefront Name *
            </label>
            <input
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              PiNet Storefront Slug
            </label>
            <input
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value)}
              placeholder={resolvedSlug}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Starter AST Template
            </label>
            <select
              value={starterTemplateId}
              onChange={(e) => setStarterTemplateId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            >
              {STOREFRONT_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Portal Access Key (optional)
            </label>
            <input
              type="password"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              placeholder="MERCHANT_PORTAL_KEY"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
          <div className="text-xs">
            <div className="font-semibold text-slate-200">
              {pioneer
                ? `Linked Pioneer: @${pioneer.username}`
                : "Optional: Link Pi Browser Pioneer UID"}
            </div>
            <div className="text-[11px] text-slate-400">
              Binds your Pi Network wallet identity directly to merchant payouts and Pi Ad rewards.
            </div>
          </div>

          <button
            type="button"
            onClick={handleLinkPiAccount}
            className="rounded-lg border border-violet-500/50 bg-violet-950/50 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-900/50 cursor-pointer"
          >
            {pioneer ? "Re-verify Pi Account" : "Link Pi Browser"}
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-violet-600 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? "Creating Workspace & Storefront..."
            : "Create Merchant Workspace"}
        </button>
      </form>
    </div>
  );
}


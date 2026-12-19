"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PiSdkExtensionClient, PioneerUser } from "@jsweb/pi-sdk-extension";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const SESSION_STORAGE_KEY = "pinet_builder_session_token";

export default function AuthPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [sandbox, setSandbox] = useState(true);
  const [pioneer, setPioneer] = useState<PioneerUser | null>(null);

  const [merchantId, setMerchantId] = useState("merchant-genesis");
  const [email, setEmail] = useState("merchant@pinet.store");
  const [accessKey, setAccessKey] = useState("");

  const [sessionToken, setSessionToken] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(SESSION_STORAGE_KEY) || "";
  });
  const [statusMessage, setStatusMessage] = useState("");
  const [loadingRole, setLoadingRole] = useState<"pioneer" | "merchant" | null>(
    null
  );

  const piClient = useMemo(
    () =>
      new PiSdkExtensionClient({
        apiBaseUrl: API_BASE,
        projectId,
        sandbox,
        sessionToken: sessionToken || undefined,
      }),
    [projectId, sandbox, sessionToken]
  );

  function persistToken(token: string) {
    setSessionToken(token);
    if (typeof window !== "undefined") {
      if (token) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, token);
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }
  }

  async function handlePiLogin() {
    setLoadingRole("pioneer");
    setStatusMessage("");

    try {
      const user = await piClient.authenticate(["username", "payments"]);
      setPioneer(user);

      if (user.accessToken) {
        const res = await fetch(`${API_BASE}/auth/pi-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken: user.accessToken }),
        });
        if (res.ok) {
          const data = (await res.json()) as { token?: string };
          if (data.token) {
            persistToken(data.token);
            piClient.setSessionToken(data.token);
          }
        }
      }

      setStatusMessage(`Signed in as Pioneer @${user.username} (${user.uid}).`);
    } catch (err: any) {
      setStatusMessage(
        err?.message ||
          "Pi Browser sign-in unavailable outside Pi Browser. Use Merchant sign-in or open in Pi Browser."
      );
    } finally {
      setLoadingRole(null);
    }
  }

  async function handleMerchantLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoadingRole("merchant");
    setStatusMessage("");

    try {
      const res = await fetch(`${API_BASE}/auth/merchant-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId: merchantId.trim() || undefined,
          email: email.trim() || undefined,
          accessKey: accessKey || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || `Merchant sign-in failed (${res.status})`);
      }
      if (data.token) {
        persistToken(data.token);
      }
      setStatusMessage(
        `Authenticated merchant session for ${data.merchant?.label || data.merchant?.id}.`
      );
    } catch (err: any) {
      setStatusMessage(err?.message || "Merchant authentication failed");
    } finally {
      setLoadingRole(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            PiNet Studio & Pioneer Sign-In
          </h1>
          <p className="text-sm text-slate-400">
            Authenticate with Pi SDK v2 in Pi Browser or issue a merchant session token for `api-gateway`.
          </p>
        </div>

        <Link
          href="/"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-500"
        >
          ← Back to Studio
        </Link>
      </header>

      {statusMessage && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Pioneer Authentication (Pi SDK v2)
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Project ID
              </label>
              <input
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sandbox}
                  onChange={(e) => setSandbox(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-violet-600"
                />
                Sandbox (`sandbox: true`)
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={loadingRole === "pioneer"}
            onClick={handlePiLogin}
            className="w-full rounded-lg bg-violet-600 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            {loadingRole === "pioneer"
              ? "Authenticating with Pi..."
              : "Sign In with Pi Browser"}
          </button>

          {pioneer && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1">
              <div className="text-emerald-400 font-semibold">
                Pioneer Verified
              </div>
              <div className="font-mono text-slate-200">
                @{pioneer.username} • UID: {pioneer.uid}
              </div>
            </div>
          )}
        </section>

        <form
          onSubmit={handleMerchantLogin}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Merchant Workspace Session
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Merchant ID
            </label>
            <input
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Merchant Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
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

          <button
            type="submit"
            disabled={loadingRole === "merchant"}
            className="w-full rounded-lg bg-purple-600 py-2.5 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50 cursor-pointer"
          >
            {loadingRole === "merchant"
              ? "Issuing Session..."
              : "Sign In as Merchant"}
          </button>
        </form>
      </div>

      {sessionToken && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Bearer Session Token
            </span>
            <button
              type="button"
              onClick={() => persistToken("")}
              className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              Clear Token
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] font-mono text-emerald-300">
            {sessionToken}
          </pre>
        </section>
      )}
    </div>
  );
}


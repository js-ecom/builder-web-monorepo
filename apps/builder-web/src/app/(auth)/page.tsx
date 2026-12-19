"use client";

import React, { useMemo, useState } from "react";
import { PiSdkExtensionClient, PioneerUser } from "@jsweb/pi-sdk-extension";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const SESSION_TOKEN_KEY = "pinet_builder_session_token";

export default function AuthLoginPage() {
  const [projectId, setProjectId] = useState("pinet-genesis-store");
  const [sandbox, setSandbox] = useState(true);
  const [pioneer, setPioneer] = useState<PioneerUser | null>(null);

  const [merchantId, setMerchantId] = useState("merchant-genesis");
  const [email, setEmail] = useState("merchant@pinet.store");
  const [accessKey, setAccessKey] = useState("");

  const [token, setToken] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(SESSION_TOKEN_KEY) || "";
  });
  const [status, setStatus] = useState("");
  const [busyRole, setBusyRole] = useState<"pioneer" | "merchant" | null>(null);

  const piClient = useMemo(
    () =>
      new PiSdkExtensionClient({
        apiBaseUrl: API_BASE,
        projectId,
        sandbox,
        sessionToken: token || undefined,
      }),
    [projectId, sandbox, token]
  );

  function saveToken(nextToken: string) {
    setToken(nextToken);
    if (typeof window !== "undefined") {
      if (nextToken) {
        window.localStorage.setItem(SESSION_TOKEN_KEY, nextToken);
      } else {
        window.localStorage.removeItem(SESSION_TOKEN_KEY);
      }
    }
  }

  async function onPioneerSignIn() {
    setBusyRole("pioneer");
    setStatus("");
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
          const payload = (await res.json()) as { token?: string };
          if (payload.token) {
            saveToken(payload.token);
            piClient.setSessionToken(payload.token);
          }
        }
      }
      setStatus(`Authenticated Pioneer @${user.username} (${user.uid}).`);
    } catch (err: any) {
      setStatus(
        err?.message ||
          "Pi SDK authentication requires Pi Browser; use Merchant sign-in for desktop preview."
      );
    } finally {
      setBusyRole(null);
    }
  }

  async function onMerchantSignIn(e: React.FormEvent) {
    e.preventDefault();
    setBusyRole("merchant");
    setStatus("");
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
        throw new Error(data?.message || `Sign-in failed (${res.status})`);
      }
      if (data.token) {
        saveToken(data.token);
      }
      setStatus(
        `Merchant session issued for ${data.merchant?.label || data.merchant?.id}.`
      );
    } catch (err: any) {
      setStatus(err?.message || "Merchant login failed");
    } finally {
      setBusyRole(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">Sign In to PiNet Studio</h1>
        <p className="text-sm text-slate-400">
          Connect via Pi Browser for Pioneer sessions or sign in with merchant credentials.
        </p>
      </div>

      {status && (
        <div className="rounded-lg border border-violet-500/40 bg-violet-950/40 px-4 py-2.5 text-xs text-violet-200">
          {status}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Pi Browser Pioneer Login
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                Sandbox mode
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={busyRole === "pioneer"}
            onClick={onPioneerSignIn}
            className="w-full rounded-lg bg-violet-600 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
          >
            {busyRole === "pioneer"
              ? "Connecting to Pi SDK..."
              : "Continue with Pi Browser"}
          </button>

          {pioneer && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs font-mono text-emerald-300">
              @{pioneer.username} ({pioneer.uid})
            </div>
          )}
        </section>

        <form
          onSubmit={onMerchantSignIn}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Merchant Workspace Login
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
              Access Key (optional)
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
            disabled={busyRole === "merchant"}
            className="w-full rounded-lg bg-purple-600 py-2.5 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50 cursor-pointer"
          >
            {busyRole === "merchant" ? "Signing In..." : "Sign In as Merchant"}
          </button>
        </form>
      </div>

      {token && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-slate-400">
              Stored Session Bearer Token
            </span>
            <button
              type="button"
              onClick={() => saveToken("")}
              className="text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] font-mono text-emerald-300">
            {token}
          </pre>
        </div>
      )}
    </div>
  );
}


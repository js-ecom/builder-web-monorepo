"use client";

import React, { useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { PiCommerceExtension } from "@jsweb/pi-sdk-extension";

interface MultiAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: { id?: string; piUsername?: string; email?: string }) => void;
}

const piExt = new PiCommerceExtension();

export function MultiAuthModal({ isOpen, onClose, onAuthenticated }: MultiAuthModalProps) {
  const [provider, setProvider] = useState<"pi" | "passkey" | "google" | "phone">("pi");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpRequested, setOtpRequested] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const loginWithPi = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await piExt.init(true);
      const user = await piExt.signInPioneer(apiBaseUrl);
      onAuthenticated(user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Pi authentication requires Pi Browser.");
    } finally {
      setLoading(false);
    }
  };

  const loginWithPasskey = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const challengeRes = await fetch(`${apiBaseUrl}/auth/passkey/challenge`, { method: "POST" });
      const options = await challengeRes.json();
      const assertion = await startAuthentication({ optionsJSON: options });

      const verifyRes = await fetch(`${apiBaseUrl}/auth/passkey/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assertion),
      });

      if (!verifyRes.ok) throw new Error("Passkey verification failed.");
      const user = await verifyRes.json();
      onAuthenticated(user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to verify passkey.");
    } finally {
      setLoading(false);
    }
  };

  const requestPhoneOtp = async () => {
    if (!phone.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await fetch(`${apiBaseUrl}/auth/phone/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      setOtpRequested(true);
    } catch {
      setErrorMsg("Failed to send SMS OTP.");
    } finally {
      setLoading(false);
    }
  };

  const verifyPhoneOtp = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${apiBaseUrl}/auth/phone/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp }),
      });
      if (!res.ok) throw new Error("Invalid verification code.");
      const user = await res.json();
      onAuthenticated(user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Connect Account</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm px-2 py-1"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold">
          {(["pi", "passkey", "google", "phone"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setProvider(tab);
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg capitalize transition ${
                provider === tab ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {tab === "pi" ? "Pi SDK" : tab}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        {provider === "pi" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Authenticate instantaneously with your Pi Network Pioneer credentials.
            </p>
            <button
              type="button"
              onClick={loginWithPi}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-sm transition"
            >
              {loading ? "Connecting..." : "Continue with Pi Network"}
            </button>
          </div>
        )}

        {provider === "passkey" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Use platform biometrics (TouchID, FaceID, or Windows Hello passkey).
            </p>
            <button
              type="button"
              onClick={loginWithPasskey}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 font-semibold text-sm transition"
            >
              {loading ? "Awaiting Biometrics..." : "Authenticate with Passkey"}
            </button>
          </div>
        )}

        {provider === "google" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Sign in with your Google email via OAuth 2.0.
            </p>
            <a
              href={`${apiBaseUrl}/auth/google/login`}
              className="block text-center w-full py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-semibold text-sm transition"
            >
              Continue with Google
            </a>
          </div>
        )}

        {provider === "phone" && (
          <div className="space-y-3 text-xs">
            {!otpRequested ? (
              <>
                <input
                  type="tel"
                  placeholder="+1 555 019 2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={requestPhoneOtp}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-sm transition"
                >
                  {loading ? "Sending..." : "Send SMS OTP"}
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-center font-mono text-base tracking-widest"
                />
                <button
                  type="button"
                  onClick={verifyPhoneOtp}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-sm transition"
                >
                  {loading ? "Verifying..." : "Verify Code"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


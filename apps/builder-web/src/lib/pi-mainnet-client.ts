import type { PiSdkGlobal } from "@jsweb/pi-sdk-extension";

export interface PiMainnetConfig {
  apiBaseUrl?: string;
  projectId: string;
}

export interface PiMainnetCheckoutParams {
  amount: number;
  memo: string;
  projectId: string;
  productId?: string;
  quantity?: number;
  pioneerUid?: string;
  pioneerUsername?: string;
  coupon?: Record<string, unknown>;
}

function getPiSdk(): PiSdkGlobal {
  const pi = typeof window !== "undefined" ? (window as Window & { Pi?: PiSdkGlobal }).Pi : undefined;
  if (!pi) {
    throw new Error("Pi Browser SDK (window.Pi) is not available");
  }
  return pi;
}

export async function initPiMainnetClient(config: PiMainnetConfig) {
  const pi = getPiSdk();
  const apiBase = (config.apiBaseUrl || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

  pi.init({ version: "2.0", sandbox: false });

  const auth = await pi.authenticate(
    ["username", "payments", "wallet_address"],
    async (incompletePayment: unknown) => {
      const paymentId =
        typeof incompletePayment === "object" &&
        incompletePayment !== null &&
        "identifier" in incompletePayment
          ? String((incompletePayment as { identifier?: unknown }).identifier ?? "")
          : "";
      if (!paymentId) return;

      await fetch(`${apiBase}/api/pi-network/incomplete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId }),
      });
    }
  );

  return auth;
}

export function createPiMainnetPayment(
  params: PiMainnetCheckoutParams,
  apiBaseUrl?: string
): Promise<{ paymentId: string; txid: string }> {
  const pi = getPiSdk();
  const apiBase = (apiBaseUrl || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

  return new Promise((resolve, reject) => {
    pi.createPayment(
      {
        amount: params.amount,
        memo: params.memo,
        metadata: {
          projectId: params.projectId,
          productId: params.productId,
          quantity: params.quantity ?? 1,
        },
      },
      {
        onReadyForServerApproval: async (paymentId: string) => {
          const res = await fetch(`${apiBase}/api/pi-network/approve`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId,
              projectId: params.projectId,
              productId: params.productId,
              amountPi: params.amount,
              pioneerUid: params.pioneerUid,
              pioneerUsername: params.pioneerUsername,
              coupon: params.coupon,
            }),
          });
          if (!res.ok) {
            throw new Error(`Mainnet server approval failed (${res.status})`);
          }
        },
        onReadyForServerCompletion: async (paymentId: string, txid: string) => {
          const res = await fetch(`${apiBase}/api/pi-network/complete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId,
              txid,
              quantity: params.quantity ?? 1,
            }),
          });
          if (!res.ok) {
            throw new Error(`Mainnet server completion failed (${res.status})`);
          }
          resolve({ paymentId, txid });
        },
        onCancel: (paymentId: string) => {
          reject(new Error(`Payment cancelled by Pioneer: ${paymentId}`));
        },
        onError: (error: unknown) => {
          reject(error instanceof Error ? error : new Error(String(error)));
        },
      }
    );
  });
}

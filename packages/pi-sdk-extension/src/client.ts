import type {
  PiAdCoupon,
  PiAdResult,
  PiAdType,
  PiAuthScope,
  PiPaymentDTO,
  PiRewardAdResponse,
  PiSdkExtensionConfig,
  PiSdkGlobal,
  PioneerUser,
} from "./types";

const DEFAULT_SCOPES: PiAuthScope[] = ["username", "payments", "wallet_address"];

export class PiExtensionClient {
  private readonly apiBaseUrl: string;
  private sandboxMode: boolean;
  private readonly defaultScopes: PiAuthScope[];
  private initialized = false;

  constructor(config: PiSdkExtensionConfig = {}) {
    this.apiBaseUrl = (config.apiBaseUrl ?? "").replace(/\/+$/, "");
    this.sandboxMode = config.sandbox ?? true;
    this.defaultScopes = config.defaultScopes?.length ? config.defaultScopes : DEFAULT_SCOPES;
  }

  private getSdk(): PiSdkGlobal | undefined {
    if (typeof window === "undefined") {
      return undefined;
    }
    return window.Pi;
  }

  async init(sandbox = this.sandboxMode): Promise<boolean> {
    this.sandboxMode = sandbox;
    const pi = this.getSdk();
    if (!pi) {
      return false;
    }

    if (!this.initialized) {
      await pi.init({ version: "2.0", sandbox });
      this.initialized = true;
    }

    return true;
  }

  async authenticate(
    scopes: PiAuthScope[] = this.defaultScopes,
    onIncompletePaymentFound?: (payment: unknown) => void
  ): Promise<PioneerUser> {
    const pi = this.getSdk();
    if (!pi) {
      throw new Error("Pi SDK is not available. Open inside Pi Browser or PiNet.");
    }

    if (!this.initialized) {
      await this.init(this.sandboxMode);
    }

    const authResult = await pi.authenticate(
      scopes,
      onIncompletePaymentFound ?? ((payment) => console.warn("Incomplete Pi payment:", payment))
    );

    const verifyUrl = `${this.apiBaseUrl}/auth/pi/verify`;
    const res = await fetch(verifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        accessToken: authResult.accessToken,
        user: authResult.user,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "Pi sign-in verification failed.");
      throw new Error(errText || "Pi sign-in verification failed.");
    }

    const payload = (await res.json()) as {
      piUid?: string;
      piUsername?: string;
      walletAddress?: string;
      user?: { uid?: string; username?: string };
    };

    return {
      uid: payload.piUid ?? payload.user?.uid ?? authResult.user.uid,
      username: payload.piUsername ?? payload.user?.username ?? authResult.user.username,
      walletAddress: payload.walletAddress,
      accessToken: authResult.accessToken,
    };
  }

  async createPayment(
    projectId: string,
    payment: PiPaymentDTO,
    onCompleted: (paymentId: string, txid: string) => void,
    onFailed?: (error: Error) => void
  ): Promise<void> {
    const pi = this.getSdk();
    if (!pi) {
      const err = new Error("Pi SDK is not available for checkout.");
      onFailed?.(err);
      throw err;
    }

    if (!this.initialized) {
      await this.init(this.sandboxMode);
    }

    pi.createPayment(payment, {
      onReadyForServerApproval: async (paymentId: string) => {
        try {
          const res = await fetch(`${this.apiBaseUrl}/pi/payments/approve`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ projectId, paymentId }),
          });
          if (!res.ok) {
            throw new Error(`Server approval failed (${res.status})`);
          }
        } catch (err) {
          onFailed?.(err instanceof Error ? err : new Error("Payment approval failed"));
        }
      },
      onReadyForServerCompletion: async (paymentId: string, txid: string) => {
        try {
          const res = await fetch(`${this.apiBaseUrl}/pi/payments/complete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ projectId, paymentId, txid }),
          });
          if (!res.ok) {
            throw new Error(`Server completion failed (${res.status})`);
          }
          onCompleted(paymentId, txid);
        } catch (err) {
          onFailed?.(err instanceof Error ? err : new Error("Payment completion failed"));
        }
      },
      onCancel: (paymentId: string) => {
        console.info("Pi payment cancelled by user:", paymentId);
      },
      onError: (error: Error) => {
        onFailed?.(error);
      },
    });
  }

  async requestAndShowAd(adType: PiAdType = "rewarded"): Promise<PiAdResult | null> {
    const pi = this.getSdk();
    if (!pi?.Ads) {
      return null;
    }

    if (!this.initialized) {
      await this.init(this.sandboxMode);
    }

    const ready = await pi.Ads.isAdReady?.(adType).catch(() => ({ ready: false }));
    if (!ready?.ready) {
      await pi.Ads.requestAd(adType);
    }

    return pi.Ads.showAd(adType);
  }

  async claimRewardCoupon(
    projectId: string,
    adType: PiAdType = "rewarded"
  ): Promise<{ granted: boolean; coupon?: PiAdCoupon; message?: string }> {
    const adResult = await this.requestAndShowAd(adType);
    if (!adResult || adResult.result !== "AD_REWARDED") {
      return {
        granted: false,
        message: "Rewarded ad was not completed.",
      };
    }

    const res = await fetch(`${this.apiBaseUrl}/pi/ads/verify-reward`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ projectId, adType, adResult }),
    });

    if (!res.ok) {
      return {
        granted: false,
        message: "Failed to verify ad reward.",
      };
    }

    const data = (await res.json()) as PiRewardAdResponse;
    const coupon: PiAdCoupon | undefined =
      data.coupon ??
      (data.couponCode || data.discountPct
        ? {
            code: data.couponCode ?? `PI-${data.discountPct ?? 5}OFF`,
            discountPct: data.discountPct ?? 5,
            projectId,
          }
        : undefined);

    return {
      granted: data.granted ?? true,
      coupon,
      message: data.message,
    };
  }
}



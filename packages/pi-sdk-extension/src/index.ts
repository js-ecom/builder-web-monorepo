import type {
  PiAdCoupon,
  PiAdType,
  PiAuthScope,
  PiPaymentDTO,
  PiRewardAdResponse,
  PiSdkExtensionConfig,
  PiSdkGlobal,
  PiSignInResponse,
  PioneerUser,
} from "./types";

export type {
  PiAdCoupon,
  PiAdResult,
  PiAdType,
  PiAdsSdk,
  PiAuthResult,
  PiAuthScope,
  PiAuthUser,
  PiInitOptions,
  PiNetStorefrontMeta,
  PiPaymentCallbacks,
  PiPaymentDTO,
  PiRewardAdResponse,
  PiSdkExtensionConfig,
  PiSdkGlobal,
  PiSignInResponse,
  PioneerUser,
} from "./types";

function getPiSdk(): PiSdkGlobal | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.Pi;
}

export class PiCommerceExtension {
  protected initialized = false;
  protected sandboxMode = true;
  protected defaultApiBaseUrl = "";
  protected sessionToken: string | null = null;
  protected defaultScopes: PiAuthScope[] = ["username", "payments", "wallet_address"];

  constructor(config?: PiSdkExtensionConfig) {
    if (config?.apiBaseUrl) {
      this.defaultApiBaseUrl = config.apiBaseUrl;
    }
    if (typeof config?.sandbox === "boolean") {
      this.sandboxMode = config.sandbox;
    }
    if (config?.sessionToken !== undefined) {
      this.sessionToken = config.sessionToken;
    }
    if (config?.defaultScopes?.length) {
      this.defaultScopes = config.defaultScopes;
    }
  }

  protected buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.sessionToken) {
      headers.Authorization = `Bearer ${this.sessionToken}`;
    }
    return headers;
  }

  async init(sandbox = this.sandboxMode): Promise<boolean> {
    this.sandboxMode = sandbox;
    const pi = getPiSdk();
    if (!pi) {
      return false;
    }

    if (!this.initialized) {
      await pi.init({ version: "2.0", sandbox });
      this.initialized = true;
    }

    return true;
  }

  isPiBrowserAvailable(): boolean {
    return Boolean(getPiSdk());
  }

  async signInPioneer(
    apiBaseUrl = this.defaultApiBaseUrl,
    onIncomplete?: (payment: unknown) => void,
    scopes: PiAuthScope[] = this.defaultScopes
  ): Promise<PiSignInResponse> {
    const pi = getPiSdk();
    if (!pi) {
      throw new Error("Open inside Pi Browser or a PiNet-enabled client to sign in with Pi.");
    }

    if (!this.initialized) {
      await this.init(this.sandboxMode);
    }

    const auth = await pi.authenticate(
      scopes,
      onIncomplete ?? ((payment) => console.warn("Incomplete Pi payment detected:", payment))
    );

    const normalizedBase = apiBaseUrl.replace(/\/+$/, "");
    const res = await fetch(`${normalizedBase}/auth/pi/verify`, {
      method: "POST",
      headers: this.buildHeaders(),
      credentials: "include",
      body: JSON.stringify({
        accessToken: auth.accessToken,
        user: auth.user,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => "Pi authentication verification failed.");
      throw new Error(errorText || "Pi authentication verification failed.");
    }

    const data = (await res.json()) as PiSignInResponse;
    return {
      ...data,
      piUid: data.piUid ?? data.user?.uid ?? auth.user.uid,
      piUsername: data.piUsername ?? data.user?.username ?? auth.user.username,
      user: data.user ?? auth.user,
      accessToken: data.accessToken ?? auth.accessToken,
    };
  }

  async executeCheckout(
    apiBaseUrl: string,
    projectId: string,
    payment: PiPaymentDTO,
    onSuccess: (txid: string) => void = () => {},
    onError?: (error: Error) => void
  ): Promise<void> {
    const inlineCallbacks = payment.callbacks;
    const handleError = (err: Error) => {
      inlineCallbacks?.onError?.(err);
      onError?.(err);
    };

    const pi = getPiSdk();
    if (!pi) {
      const err = new Error("Pi SDK unavailable. Please open in Pi Browser.");
      handleError(err);
      throw err;
    }

    if (!this.initialized) {
      await this.init(this.sandboxMode);
    }

    const resolvedAmount = Number(payment.amount ?? payment.amountPi ?? 0);
    const { callbacks: _ignoredCallbacks, ...paymentPayload } = payment;
    const normalizedPayment: PiPaymentDTO = {
      ...paymentPayload,
      amount: resolvedAmount,
      amountPi: payment.amountPi ?? resolvedAmount,
      memo: payment.memo ?? payment.title ?? "Pi Storefront Order",
      metadata: payment.metadata ?? {},
    };

    const normalizedBase = apiBaseUrl.replace(/\/+$/, "");

    pi.createPayment(normalizedPayment as Required<Pick<PiPaymentDTO, "memo">> & PiPaymentDTO, {
      onReadyForServerApproval: async (paymentId: string) => {
        try {
          await inlineCallbacks?.onReadyForServerApproval?.(paymentId);
          const approveRes = await fetch(`${normalizedBase}/pi/payments/approve`, {
            method: "POST",
            headers: this.buildHeaders(),
            credentials: "include",
            body: JSON.stringify({ projectId, paymentId }),
          });
          if (!approveRes.ok) {
            throw new Error(`Payment approval failed (${approveRes.status})`);
          }
          await inlineCallbacks?.onApproved?.(paymentId);
        } catch (err) {
          const errorObj = err instanceof Error ? err : new Error("Payment approval failed");
          handleError(errorObj);
        }
      },
      onReadyForServerCompletion: async (paymentId: string, txid: string) => {
        try {
          await inlineCallbacks?.onReadyForServerCompletion?.(paymentId, txid);
          const completeRes = await fetch(`${normalizedBase}/pi/payments/complete`, {
            method: "POST",
            headers: this.buildHeaders(),
            credentials: "include",
            body: JSON.stringify({ projectId, paymentId, txid }),
          });
          if (!completeRes.ok) {
            throw new Error(`Payment completion failed (${completeRes.status})`);
          }
          await inlineCallbacks?.onCompleted?.(paymentId, txid);
          inlineCallbacks?.onSuccess?.(txid);
          onSuccess(txid);
        } catch (err) {
          const errorObj = err instanceof Error ? err : new Error("Payment completion failed");
          handleError(errorObj);
        }
      },
      onCancel: (paymentId: string) => {
        console.info("Pi payment cancelled:", paymentId);
        inlineCallbacks?.onCancel?.(paymentId);
      },
      onError: (err: Error, paymentObj?: unknown) => {
        console.error("Pi payment error:", err);
        inlineCallbacks?.onError?.(err, paymentObj);
        onError?.(err);
      },
    });
  }

  async triggerRewardedAdForDiscount(
    apiBaseUrl: string,
    projectId: string,
    adType: PiAdType = "rewarded"
  ): Promise<PiRewardAdResponse> {
    const pi = getPiSdk();
    if (!pi?.Ads) {
      return {
        granted: false,
        message: "Pi Ads SDK is only available inside Pi Browser.",
      };
    }

    if (!this.initialized) {
      await this.init(this.sandboxMode);
    }

    const readyCheck = await pi.Ads.isAdReady?.(adType).catch(() => ({ ready: true }));
    if (readyCheck && readyCheck.ready === false) {
      await pi.Ads.requestAd(adType);
    }

    const adResponse = await pi.Ads.showAd(adType);
    if (adResponse.result === "AD_REWARDED") {
      const normalizedBase = apiBaseUrl.replace(/\/+$/, "");
      const res = await fetch(`${normalizedBase}/pi/ads/verify-reward`, {
        method: "POST",
        headers: this.buildHeaders(),
        credentials: "include",
        body: JSON.stringify({ projectId, adType, adResult: adResponse }),
      });

      if (!res.ok) {
        return {
          granted: false,
          message: "Failed to verify ad reward on server.",
        };
      }

      const data = (await res.json()) as PiRewardAdResponse;
      const resolvedCode = data.code ?? data.couponCode ?? data.coupon?.code;
      return {
        granted: data.granted ?? true,
        code: resolvedCode,
        couponCode: resolvedCode,
        coupon: data.coupon,
        discountPct: data.discountPct ?? data.coupon?.discountPct,
        message: data.message,
      };
    }

    return {
      granted: false,
      message: "Rewarded ad was not completed.",
    };
  }
}

export class PiSdkExtensionClient extends PiCommerceExtension {
  private readonly defaultProjectId: string;

  constructor(configOrApiBaseUrl: PiSdkExtensionConfig | string = {}, sandbox = true) {
    const config: PiSdkExtensionConfig =
      typeof configOrApiBaseUrl === "string"
        ? { apiBaseUrl: configOrApiBaseUrl, sandbox }
        : configOrApiBaseUrl;
    super(config);
    this.defaultProjectId = config.projectId ?? "demo-project";
  }

  setSessionToken(token: string | null): void {
    this.sessionToken = token;
  }

  async authenticate(
    scopes: PiAuthScope[] = this.defaultScopes,
    onIncomplete?: (payment: unknown) => void
  ): Promise<PioneerUser> {
    const res = await this.signInPioneer(this.defaultApiBaseUrl, onIncomplete, scopes);
    return {
      uid: res.piUid ?? res.user?.uid ?? "",
      username: res.piUsername ?? res.user?.username ?? "",
      walletAddress: res.walletAddress,
      accessToken: res.accessToken,
    };
  }

  async authenticatePioneer(
    apiBaseUrl = this.defaultApiBaseUrl,
    onIncomplete?: (payment: unknown) => void
  ): Promise<PioneerUser> {
    const res = await this.signInPioneer(apiBaseUrl, onIncomplete);
    return {
      uid: res.piUid ?? res.user?.uid ?? "",
      username: res.piUsername ?? res.user?.username ?? "",
      walletAddress: res.walletAddress,
      accessToken: res.accessToken,
    };
  }

  async requestRewardedAdCoupon(
    projectIdOrDiscount?: string | number,
    adType: PiAdType = "rewarded"
  ): Promise<PiRewardAdResponse> {
    const projectId =
      typeof projectIdOrDiscount === "string" && projectIdOrDiscount.length > 0
        ? projectIdOrDiscount
        : this.defaultProjectId;
    return this.triggerRewardedAdForDiscount(this.defaultApiBaseUrl, projectId, adType);
  }

  async startCheckout(
    payment: PiPaymentDTO,
    onSuccess: (txid: string) => void = () => {},
    onError?: (error: Error) => void,
    projectId = this.defaultProjectId
  ): Promise<void> {
    return this.executeCheckout(this.defaultApiBaseUrl, projectId, payment, onSuccess, onError);
  }
}

export const JSEcommerceExtension = PiCommerceExtension;
export type JSEcommerceExtension = PiCommerceExtension;
export type PiAuthScope = "username" | "payments" | "roles" | "wallet_address";

export interface PiInitOptions {
  version: "2.0";
  sandbox: boolean;
}

export interface PiAuthUser {
  uid: string;
  username: string;
}

export interface PioneerUser extends PiAuthUser {
  walletAddress?: string;
  accessToken?: string;
}

export interface PiAuthResult {
  accessToken: string;
  user: PiAuthUser;
}

export interface PiPaymentDTO {
  amount?: number;
  amountPi?: number;
  memo?: string;
  title?: string;
  metadata?: Record<string, unknown>;
  productId?: string;
  projectId?: string;
  couponCode?: string;
  callbacks?: Partial<PiPaymentCallbacks> & {
    onApproved?: (paymentId: string) => void | Promise<void>;
    onCompleted?: (paymentId: string, txid: string) => void | Promise<void>;
    onSuccess?: (txid: string) => void;
    onError?: (error: Error) => void;
  };
}

export interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void | Promise<void>;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void | Promise<void>;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: unknown) => void;
}

export type PiAdType = "interstitial" | "rewarded";

export interface PiAdResult {
  type: string;
  result: string;
}

export interface PiAdsSdk {
  isAdReady?: (adType: PiAdType) => Promise<{ ready: boolean }>;
  requestAd: (adType: PiAdType) => Promise<PiAdResult>;
  showAd: (adType: PiAdType) => Promise<PiAdResult>;
}

export interface PiSdkGlobal {
  init: (opts: PiInitOptions) => Promise<void> | void;
  authenticate: (
    scopes: PiAuthScope[],
    onIncompletePaymentFound?: (payment: unknown) => void
  ) => Promise<PiAuthResult>;
  createPayment: (paymentData: PiPaymentDTO, callbacks: PiPaymentCallbacks) => void;
  Ads?: PiAdsSdk;
}

export interface PiSignInResponse {
  piUid?: string;
  piUsername?: string;
  walletAddress?: string;
  user?: PiAuthUser;
  accessToken?: string;
  [key: string]: unknown;
}

export interface PiAdCoupon {
  code: string;
  discountPct: number;
  expiresAt?: string;
  projectId?: string;
}

export interface PiRewardAdResponse {
  granted: boolean;
  code?: string;
  couponCode?: string;
  coupon?: PiAdCoupon;
  discountPct?: number;
  message?: string;
}

export interface PiSdkExtensionConfig {
  apiBaseUrl?: string;
  projectId?: string;
  sandbox?: boolean;
  sessionToken?: string | null;
  defaultScopes?: PiAuthScope[];
}

export interface PiNetStorefrontMeta {
  enabled: boolean;
  slug?: string;
  appId?: string;
  sandboxMode: boolean;
  seo?: {
    title?: string;
    description?: string;
    ogImage?: string;
    allowExternalBrowsers?: boolean;
  };
}

declare global {
  interface Window {
    Pi?: PiSdkGlobal;
  }
}
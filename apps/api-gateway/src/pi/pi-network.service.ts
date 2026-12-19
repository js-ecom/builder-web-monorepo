import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  OnModuleDestroy,
  UnauthorizedException,
} from "@nestjs/common";
import * as crypto from "crypto";
import Redis from "ioredis";
import { PrismaService } from "../prisma/prisma.service";

export interface PiCouponPayload {
  code: string;
  pioneerUid: string;
  projectId: string;
  discountPct: number;
  expiresAt: number;
  nonce: string;
  sig: string;
}

@Injectable()
export class PiNetworkService implements OnModuleDestroy {
  private readonly logger = new Logger(PiNetworkService.name);
  private readonly redis: Redis;
  private readonly piApiBase =
    process.env.PI_PLATFORM_API_URL || "https://api.minepi.com/v2";
  private readonly piServerKey = process.env.PI_SERVER_API_KEY || "";
  private readonly couponSecret =
    process.env.PI_COUPON_HMAC_SECRET ||
    process.env.JWT_SECRET ||
    "dev-pi-coupon-secret-change-in-prod";

  constructor(private readonly prisma: PrismaService) {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    this.redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      lazyConnect: true,
    });
    this.redis.connect().catch((err) => {
      this.logger.warn(`Redis initial connection warning: ${err?.message}`);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit().catch(() => null);
  }

  async verifyPioneerToken(accessToken: string): Promise<{
    uid: string;
    username: string;
  }> {
    if (!accessToken) {
      throw new UnauthorizedException("Missing Pi access token");
    }

    const res = await fetch(`${this.piApiBase}/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      throw new UnauthorizedException("Invalid or expired Pi access token");
    }

    const data = (await res.json()) as { uid?: string; username?: string };
    if (!data.uid) {
      throw new UnauthorizedException("Pi user profile missing UID");
    }

    return {
      uid: data.uid,
      username: data.username || data.uid,
    };
  }

  issueAdRewardCoupon(params: {
    pioneerUid: string;
    projectId: string;
    discountPct?: number;
    ttlSeconds?: number;
  }): PiCouponPayload {
    const discountPct = Math.min(
      50,
      Math.max(1, Math.round(params.discountPct ?? 10))
    );
    const expiresAt = Date.now() + (params.ttlSeconds ?? 900) * 1000;
    const nonce = crypto.randomBytes(8).toString("hex");
    const code = `PIAD-${discountPct}-${nonce.slice(0, 6).toUpperCase()}`;

    const message = `${code}|${params.pioneerUid}|${params.projectId}|${discountPct}|${expiresAt}|${nonce}`;
    const sig = crypto
      .createHmac("sha256", this.couponSecret)
      .update(message)
      .digest("hex");

    return {
      code,
      pioneerUid: params.pioneerUid,
      projectId: params.projectId,
      discountPct,
      expiresAt,
      nonce,
      sig,
    };
  }

  verifyAdRewardCoupon(coupon: PiCouponPayload, expectedProjectId: string): {
    valid: boolean;
    discountPct: number;
    reason?: string;
  } {
    if (
      !coupon?.code ||
      !coupon?.pioneerUid ||
      !coupon?.projectId ||
      !coupon?.nonce ||
      !coupon?.sig ||
      !coupon?.expiresAt
    ) {
      return { valid: false, discountPct: 0, reason: "Malformed coupon payload" };
    }

    if (coupon.projectId !== expectedProjectId) {
      return {
        valid: false,
        discountPct: 0,
        reason: "Coupon scoped to a different storefront project",
      };
    }

    if (Date.now() > coupon.expiresAt) {
      return { valid: false, discountPct: 0, reason: "Coupon has expired" };
    }

    const message = `${coupon.code}|${coupon.pioneerUid}|${coupon.projectId}|${coupon.discountPct}|${coupon.expiresAt}|${coupon.nonce}`;
    const expectedSig = crypto
      .createHmac("sha256", this.couponSecret)
      .update(message)
      .digest("hex");

    const sigBuf = Buffer.from(coupon.sig, "hex");
    const expBuf = Buffer.from(expectedSig, "hex");
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return {
        valid: false,
        discountPct: 0,
        reason: "Invalid coupon signature",
      };
    }

    return {
      valid: true,
      discountPct: Number(coupon.discountPct) || 0,
    };
  }

  async approvePayment(body: {
    paymentId: string;
    projectId: string;
    productId?: string;
    amountPi: number;
    pioneerUid?: string;
    pioneerUsername?: string;
    coupon?: PiCouponPayload;
  }) {
    return {
      approved: true,
      paymentId: body.paymentId,
      projectId: body.projectId,
      amountPi: body.amountPi,
    };
  }

  async completePayment(body: {
    paymentId: string;
    txid: string;
    quantity?: number;
  }) {
    return {
      completed: true,
      paymentId: body.paymentId,
      txid: body.txid,
      quantity: body.quantity ?? 1,
    };
  }
}

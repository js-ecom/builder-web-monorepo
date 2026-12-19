import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  OnModuleDestroy,
  UnauthorizedException,
} from "@nestjs/common";
import { OrderStatus, Prisma } from "@jsweb/database";
import * as crypto from "crypto";
import Redis from "ioredis";
import { PrismaService } from "../../prisma/prisma.service";

export interface PiAdCoupon {
  code: string;
  pioneerUid: string;
  projectId: string;
  discountPct: number;
  expiresAt: number;
  nonce: string;
  sig: string;
}

export interface PioneerProfile {
  uid: string;
  username: string;
}

export interface ApprovePiNetworkPaymentDto {
  paymentId: string;
  projectId: string;
  productId?: string;
  amountPi: number;
  pioneerUid?: string;
  pioneerUsername?: string;
  coupon?: PiAdCoupon;
}

export interface CompletePiNetworkPaymentDto {
  paymentId: string;
  txid: string;
  quantity?: number;
}

interface PiPlatformPaymentResponse {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata?: {
    projectId?: string;
    productId?: string;
    quantity?: number;
  };
  status: {
    developer_approved: boolean;
    transaction_verified: boolean;
    developer_completed: boolean;
    cancelled: boolean;
    user_cancelled: boolean;
  };
  transaction?: {
    txid?: string;
    verified?: boolean;
  } | null;
}

@Injectable()
export class PiNetworkService implements OnModuleDestroy {
  private readonly logger = new Logger(PiNetworkService.name);
  private readonly redis: Redis;
  private readonly platformApiUrl =
    process.env.PI_PLATFORM_API_URL || "https://api.minepi.com/v2";
  private readonly serverApiKey = process.env.PI_SERVER_API_KEY || "";
  private readonly couponSecret =
    process.env.PI_COUPON_HMAC_SECRET ||
    process.env.JWT_SECRET ||
    "dev-pi-network-hmac-secret";

  constructor(private readonly prisma: PrismaService) {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    this.redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      lazyConnect: true,
    });
    this.redis.connect().catch((err) => {
      this.logger.warn(`Redis connection notice: ${err?.message}`);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit().catch(() => null);
  }

  private getServerHeaders(): HeadersInit {
    if (!this.serverApiKey) {
      throw new BadGatewayException("PI_SERVER_API_KEY is not configured");
    }
    return {
      Authorization: `Key ${this.serverApiKey}`,
      "Content-Type": "application/json",
    };
  }

  async authenticatePioneer(accessToken: string): Promise<PioneerProfile> {
    if (!accessToken) {
      throw new UnauthorizedException("Pi SDK access token is required");
    }

    const response = await fetch(`${this.platformApiUrl}/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new UnauthorizedException(
        "Failed to verify Pioneer session with Pi Platform"
      );
    }

    const payload = (await response.json()) as {
      uid?: string;
      username?: string;
    };

    if (!payload.uid) {
      throw new UnauthorizedException("Pi Platform profile missing uid");
    }

    return {
      uid: payload.uid,
      username: payload.username || payload.uid,
    };
  }

  issueAdRewardCoupon(params: {
    pioneerUid: string;
    projectId: string;
    discountPct?: number;
    ttlSeconds?: number;
  }): PiAdCoupon {
    if (!params.pioneerUid || !params.projectId) {
      throw new BadRequestException("pioneerUid and projectId are required");
    }

    const discountPct = Math.min(
      50,
      Math.max(1, Math.round(params.discountPct ?? 10))
    );
    const expiresAt = Date.now() + (params.ttlSeconds ?? 900) * 1000;
    const nonce = crypto.randomBytes(8).toString("hex");
    const code = `PIAD-${discountPct}-${nonce.slice(0, 6).toUpperCase()}`;

    const canonical = `${code}|${params.pioneerUid}|${params.projectId}|${discountPct}|${expiresAt}|${nonce}`;
    const sig = crypto
      .createHmac("sha256", this.couponSecret)
      .update(canonical)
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

  verifyAdRewardCoupon(
    coupon: PiAdCoupon,
    expectedProjectId: string
  ): { valid: boolean; discountPct: number; reason?: string } {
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

    const canonical = `${coupon.code}|${coupon.pioneerUid}|${coupon.projectId}|${coupon.discountPct}|${coupon.expiresAt}|${coupon.nonce}`;
    const expectedSig = crypto
      .createHmac("sha256", this.couponSecret)
      .update(canonical)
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

  async approvePayment(body: ApprovePiNetworkPaymentDto) {
    if (!body.paymentId || !body.projectId || !(body.amountPi > 0)) {
      throw new BadRequestException(
        "paymentId, projectId, and positive amountPi are required"
      );
    }

    const project = await this.prisma.project.findUnique({
      where: { id: body.projectId },
    });
    if (!project) {
      throw new BadRequestException(`Project ${body.projectId} not found`);
    }

    let appliedDiscountPct = 0;
    let couponCode: string | null = null;

    if (body.coupon) {
      const check = this.verifyAdRewardCoupon(body.coupon, body.projectId);
      if (!check.valid) {
        throw new BadRequestException(check.reason || "Invalid ad reward coupon");
      }
      if (body.pioneerUid && body.coupon.pioneerUid !== body.pioneerUid) {
        throw new BadRequestException("Coupon pioneerUid does not match buyer");
      }
      appliedDiscountPct = check.discountPct;
      couponCode = body.coupon.code;
    }

    const finalAmountPi = Number(
      (body.amountPi * (1 - appliedDiscountPct / 100)).toFixed(7)
    );
    if (!(finalAmountPi > 0)) {
      throw new BadRequestException("Computed Mainnet Pi amount must be positive");
    }

    const piRes = await fetch(
      `${this.platformApiUrl}/payments/${encodeURIComponent(body.paymentId)}/approve`,
      {
        method: "POST",
        headers: this.getServerHeaders(),
      }
    );

    if (!piRes.ok) {
      const errText = await piRes.text();
      this.logger.error(
        `Pi Mainnet approve failed for ${body.paymentId}: ${piRes.status} ${errText}`
      );
      throw new BadGatewayException(
        `Pi Platform rejected payment approval (${piRes.status})`
      );
    }

    const order = await this.prisma.piOrder.upsert({
      where: { piPaymentId: body.paymentId },
      create: {
        projectId: body.projectId,
        productId: body.productId ?? null,
        piPaymentId: body.paymentId,
        amountPi: new Prisma.Decimal(finalAmountPi.toFixed(7)),
        discountPct: appliedDiscountPct,
        couponCode,
        pioneerUid: body.pioneerUid ?? null,
        pioneerUsername: body.pioneerUsername ?? null,
        status: OrderStatus.APPROVED,
      },
      update: {
        amountPi: new Prisma.Decimal(finalAmountPi.toFixed(7)),
        discountPct: appliedDiscountPct,
        couponCode,
        pioneerUid: body.pioneerUid ?? undefined,
        pioneerUsername: body.pioneerUsername ?? undefined,
        status: OrderStatus.APPROVED,
      },
    });

    return {
      approved: true,
      paymentId: body.paymentId,
      orderId: order.id,
      amountPi: finalAmountPi,
      discountPct: appliedDiscountPct,
      status: order.status,
    };
  }

  async completePayment(body: CompletePiNetworkPaymentDto) {
    if (!body.paymentId || !body.txid) {
      throw new BadRequestException("paymentId and txid are required");
    }

    const existingOrder = await this.prisma.piOrder.findUnique({
      where: { piPaymentId: body.paymentId },
    });
    if (existingOrder?.status === OrderStatus.COMPLETED) {
      return {
        completed: true,
        paymentId: body.paymentId,
        txid: existingOrder?.txid ?? body.txid,
        orderId: existingOrder?.id,
        idempotent: true,
      };
    }

    const piRes = await fetch(
      `${this.platformApiUrl}/payments/${encodeURIComponent(body.paymentId)}/complete`,
      {
        method: "POST",
        headers: this.getServerHeaders(),
        body: JSON.stringify({ txid: body.txid }),
      }
    );

    if (!piRes.ok) {
      const errText = await piRes.text();
      this.logger.error(
        `Pi Mainnet complete failed for ${body.paymentId}: ${piRes.status} ${errText}`
      );
      throw new BadGatewayException(
        `Pi Platform rejected payment completion (${piRes.status})`
      );
    }

    const qty = Math.max(1, Math.floor(body.quantity ?? 1));

    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const current = await tx.piOrder.findUnique({
        where: { piPaymentId: body.paymentId },
      });
      if (!current) {
        throw new BadRequestException(
          `No approved order found for paymentId ${body.paymentId}`
        );
      }

      if (current.productId) {
        const decremented = await tx.product.updateMany({
          where: {
            id: current.productId,
            inventoryCount: { gte: qty },
          },
          data: {
            inventoryCount: { decrement: qty },
          },
        });
        if (decremented.count === 0) {
          throw new ConflictException(
            `Insufficient inventory for product ${current.productId}`
          );
        }
      }

      return tx.piOrder.update({
        where: { piPaymentId: body.paymentId },
        data: {
          txid: body.txid,
          status: OrderStatus.COMPLETED,
          completedAt: new Date(),
        },
      });
    });

    return {
      completed: true,
      paymentId: body.paymentId,
      txid: updatedOrder.txid,
      orderId: updatedOrder.id,
      status: updatedOrder.status,
    };
  }

  async recoverIncompletePayment(paymentId: string) {
    if (!paymentId) {
      throw new BadRequestException("paymentId is required");
    }

    const res = await fetch(
      `${this.platformApiUrl}/payments/${encodeURIComponent(paymentId)}`,
      { headers: this.getServerHeaders() }
    );

    if (!res.ok) {
      throw new BadGatewayException(
        `Unable to inspect Pi payment ${paymentId} (${res.status})`
      );
    }

    const payment = (await res.json()) as PiPlatformPaymentResponse;
    const txid = payment.transaction?.txid;

    if (payment.status?.cancelled || payment.status?.user_cancelled) {
      await this.prisma.piOrder.updateMany({
        where: { piPaymentId: paymentId },
        data: { status: OrderStatus.CANCELLED },
      });
      return { recovered: true, action: "CANCELLED", paymentId };
    }

    if (
      payment.status?.transaction_verified &&
      txid &&
      !payment.status?.developer_completed
    ) {
      const completed = await this.completePayment({
        paymentId,
        txid,
        quantity: payment.metadata?.quantity ?? 1,
      });
      return { recovered: true, action: "COMPLETED", ...completed };
    }

    return {
      recovered: false,
      action: "NO_OP",
      paymentId,
      status: payment.status,
    };
  }
}

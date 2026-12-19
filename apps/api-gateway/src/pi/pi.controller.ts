import { Body, Controller, Headers, Post } from "@nestjs/common";
import { PiCouponPayload, PiNetworkService } from "./pi-network.service";

@Controller("pi")
export class PiController {
  constructor(private readonly piNetwork: PiNetworkService) {}

  @Post("auth")
  async auth(
    @Headers("authorization") authHeader?: string,
    @Body() body?: { accessToken?: string }
  ) {
    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
    const token = body?.accessToken || bearerToken || "";
    const pioneer = await this.piNetwork.verifyPioneerToken(token);
    return { ok: true, pioneer };
  }

  @Post("ad-reward")
  async issueAdReward(
    @Body()
    body: {
      pioneerUid: string;
      projectId: string;
      discountPct?: number;
    }
  ) {
    const coupon = this.piNetwork.issueAdRewardCoupon({
      pioneerUid: body.pioneerUid,
      projectId: body.projectId,
      discountPct: body.discountPct,
    });
    return { coupon };
  }

  @Post("approve")
  async approve(
    @Body()
    body: {
      paymentId: string;
      projectId: string;
      productId?: string;
      amountPi: number;
      pioneerUid?: string;
      pioneerUsername?: string;
      coupon?: PiCouponPayload;
    }
  ) {
    return this.piNetwork.approvePayment(body);
  }

  @Post("complete")
  async complete(
    @Body()
    body: {
      paymentId: string;
      txid: string;
      quantity?: number;
    }
  ) {
    return this.piNetwork.completePayment(body);
  }
}


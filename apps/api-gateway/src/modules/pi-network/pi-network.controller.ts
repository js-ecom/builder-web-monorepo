import { Body, Controller, Headers, Post } from "@nestjs/common";
import { PiAdCoupon, PiNetworkService } from "./pi-network.service";

@Controller("pi-network")
export class PiNetworkController {
  constructor(private readonly piNetworkService: PiNetworkService) {}

  @Post("auth")
  async auth(
    @Headers("authorization") authHeader?: string,
    @Body() body?: { accessToken?: string }
  ) {
    const bearer = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
    const token = body?.accessToken || bearer || "";
    const pioneer = await this.piNetworkService.authenticatePioneer(token);
    return { ok: true, pioneer };
  }

  @Post("ad-reward")
  async adReward(
    @Body()
    body: {
      pioneerUid: string;
      projectId: string;
      discountPct?: number;
      ttlSeconds?: number;
    }
  ) {
    const coupon = this.piNetworkService.issueAdRewardCoupon(body);
    return { ok: true, coupon };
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
      coupon?: PiAdCoupon;
    }
  ) {
    return this.piNetworkService.approvePayment(body);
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
    return this.piNetworkService.completePayment(body);
  }
  @Post("incomplete")
  async recoverIncomplete(@Body() body: { paymentId: string }) {
    return this.piNetworkService.recoverIncompletePayment(body.paymentId);
  }
}


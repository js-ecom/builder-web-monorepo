import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("pi-login")
  async piLogin(@Body() body: { accessToken: string }) {
    const session = await this.authService.loginWithPiAccessToken(
      body?.accessToken
    );
    return {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: {
        uid: session.claims.sub,
        username: session.claims.username,
        role: session.claims.role,
      },
    };
  }

  @Post("merchant-login")
  async merchantLogin(
    @Body()
    body: {
      merchantId?: string;
      email?: string;
      accessKey?: string;
    }
  ) {
    const session = this.authService.loginMerchant(body || {});
    return {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      merchant: {
        id: session.claims.sub,
        label: session.claims.username,
        role: session.claims.role,
      },
    };
  }

  @Get("me")
  async me(@Headers("authorization") authHeader?: string) {
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Bearer token required");
    }
    const token = authHeader.slice(7).trim();
    const claims = this.authService.verifySessionToken(token);
    return { ok: true, claims };
  }
}


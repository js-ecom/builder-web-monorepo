import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import * as crypto from "crypto";

export type SessionRole = "merchant" | "pioneer";

export interface SessionClaims {
  sub: string;
  username?: string;
  role: SessionRole;
  exp: number;
}

@Injectable()
export class AuthService {
  private readonly secret =
    process.env.JWT_SECRET || "dev-gateway-session-secret-change-in-prod";
  private readonly piApiBase =
    process.env.PI_PLATFORM_API_URL || "https://api.minepi.com/v2";

  issueSessionToken(params: {
    sub: string;
    username?: string;
    role: SessionRole;
    ttlSeconds?: number;
  }): { token: string; expiresAt: number; claims: SessionClaims } {
    const expiresAt = Math.floor(Date.now() / 1000) + (params.ttlSeconds ?? 86400);
    const claims: SessionClaims = {
      sub: params.sub,
      username: params.username,
      role: params.role,
      exp: expiresAt,
    };

    const encodedPayload = Buffer.from(JSON.stringify(claims)).toString(
      "base64url"
    );
    const signature = crypto
      .createHmac("sha256", this.secret)
      .update(encodedPayload)
      .digest("base64url");

    return {
      token: `${encodedPayload}.${signature}`,
      expiresAt,
      claims,
    };
  }

  verifySessionToken(token: string): SessionClaims {
    if (!token) {
      throw new UnauthorizedException("Missing session bearer token");
    }

    const parts = token.split(".");
    if (parts.length !== 2) {
      throw new UnauthorizedException("Malformed session token");
    }

    const [encodedPayload, signature] = parts;
    const expectedSignature = crypto
      .createHmac("sha256", this.secret)
      .update(encodedPayload)
      .digest("base64url");

    const actualBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSignature);

    if (
      actualBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(actualBuf, expectedBuf)
    ) {
      throw new UnauthorizedException("Invalid session token signature");
    }

    let claims: SessionClaims;
    try {
      claims = JSON.parse(
        Buffer.from(encodedPayload, "base64url").toString("utf8")
      ) as SessionClaims;
    } catch {
      throw new UnauthorizedException("Invalid session token payload");
    }

    if (!claims?.sub || !claims?.role || typeof claims.exp !== "number") {
      throw new UnauthorizedException("Incomplete session claims");
    }

    if (claims.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException("Session token has expired");
    }

    return claims;
  }

  async loginWithPiAccessToken(accessToken: string) {
    if (!accessToken?.trim()) {
      throw new BadRequestException("Pi SDK accessToken is required");
    }

    const res = await fetch(`${this.piApiBase}/me`, {
      headers: { Authorization: `Bearer ${accessToken.trim()}` },
    });

    if (!res.ok) {
      throw new UnauthorizedException("Pi Platform rejected access token");
    }

    const profile = (await res.json()) as { uid?: string; username?: string };
    if (!profile.uid) {
      throw new UnauthorizedException("Pi Platform user profile missing uid");
    }

    return this.issueSessionToken({
      sub: profile.uid,
      username: profile.username || profile.uid,
      role: "pioneer",
    });
  }

  loginMerchant(params: { merchantId?: string; email?: string; accessKey?: string }) {
    const requiredKey = process.env.MERCHANT_PORTAL_KEY;
    if (requiredKey && params.accessKey !== requiredKey) {
      throw new UnauthorizedException("Invalid merchant access key");
    }

    const subject =
      params.merchantId?.trim() ||
      params.email?.trim() ||
      "merchant-default";

    return this.issueSessionToken({
      sub: subject,
      username: params.email?.trim() || subject,
      role: "merchant",
    });
  }
}


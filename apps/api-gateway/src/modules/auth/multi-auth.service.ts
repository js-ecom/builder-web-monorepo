import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";

interface StoredUser {
  id: string;
  piUid: string;
  piUsername?: string;
}

interface StoredPasskey {
  id: string;
  userId: string;
  credentialId: string;
  publicKey: Buffer;
  counter: bigint;
  transports: string[];
}

@Injectable()
export class MultiAuthService {
  private readonly usersByPiUid = new Map<string, StoredUser>();
  private readonly passkeys = new Map<string, StoredPasskey>();

  constructor(private readonly prisma: PrismaService) {}

  async authenticateWithPi(accessToken: string) {
    const res = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new UnauthorizedException("Invalid Pi access token");
    }
    const data = (await res.json()) as { uid?: string; username?: string };
    if (!data?.uid) {
      throw new UnauthorizedException("Invalid Pi access token");
    }

    const existing = this.usersByPiUid.get(data.uid);
    const user: StoredUser = {
      id: existing?.id ?? `pi-${data.uid}`,
      piUid: data.uid,
      piUsername: data.username,
    };
    this.usersByPiUid.set(data.uid, user);
    return user;
  }

  async createPasskeyChallenge(userId: string, emailOrPhone: string) {
    const options = await generateRegistrationOptions({
      rpName: "JS AI Website and Ecommerce Builder",
      rpID: process.env.RP_ID || "localhost",
      userName: emailOrPhone,
      attestationType: "none",
    });
    return options;
  }

  async verifyAndSavePasskey(
    userId: string,
    attestationResponse: any,
    expectedChallenge: string
  ) {
    const verification = await verifyRegistrationResponse({
      response: attestationResponse,
      expectedChallenge,
      expectedOrigin: process.env.FRONTEND_URL || "http://localhost:3000",
      expectedRPID: process.env.RP_ID || "localhost",
    });

    if (!verification.verified || !verification.registrationInfo) {
      throw new UnauthorizedException("Passkey verification failed");
    }

    const { credential } = verification.registrationInfo;
    const record: StoredPasskey = {
      id: `pk_${Date.now()}`,
      userId,
      credentialId: credential.id,
      publicKey: Buffer.from(credential.publicKey),
      counter: BigInt(credential.counter),
      transports: credential.transports || [],
    };
    this.passkeys.set(record.credentialId, record);
    return record;
  }
}

import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis";
import { PrismaService } from "../../prisma/prisma.service";

export interface DependencyCheckResult {
  status: "up" | "down";
  latencyMs: number;
  error?: string;
}

export interface GatewayHealthReport {
  status: "ok" | "degraded";
  service: "api-gateway";
  uptimeSec: number;
  timestamp: string;
  checks: {
    postgres: DependencyCheckResult;
    redis: DependencyCheckResult;
  };
}

@Injectable()
export class HealthService implements OnModuleDestroy {
  private readonly logger = new Logger(HealthService.name);
  private readonly redis: Redis;

  constructor(private readonly prisma: PrismaService) {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    this.redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      lazyConnect: true,
    });
    this.redis.connect().catch((err) => {
      this.logger.warn(`Redis probe client connect warning: ${err?.message}`);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit().catch(() => null);
  }

  private async checkPostgres(): Promise<DependencyCheckResult> {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: "up", latencyMs: Date.now() - start };
    } catch (err: any) {
      return {
        status: "down",
        latencyMs: Date.now() - start,
        error: err?.message || "PostgreSQL query failed",
      };
    }
  }

  private async checkRedis(): Promise<DependencyCheckResult> {
    const start = Date.now();
    try {
      if (this.redis.status !== "ready") {
        await this.redis.connect();
      }
      const pong = await this.redis.ping();
      if (pong !== "PONG") {
        throw new Error(`Unexpected PING reply: ${pong}`);
      }
      return { status: "up", latencyMs: Date.now() - start };
    } catch (err: any) {
      return {
        status: "down",
        latencyMs: Date.now() - start,
        error: err?.message || "Redis PING failed",
      };
    }
  }

  async getReadinessReport(): Promise<GatewayHealthReport> {
    const [postgres, redis] = await Promise.all([
      this.checkPostgres(),
      this.checkRedis(),
    ]);

    const healthy = postgres.status === "up" && redis.status === "up";

    return {
      status: healthy ? "ok" : "degraded",
      service: "api-gateway",
      uptimeSec: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      checks: {
        postgres,
        redis,
      },
    };
  }
}


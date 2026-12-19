import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

export interface ExportedStorefrontBundle {
  projectId: string;
  slug: string;
  filename: string;
  html: string;
  astJson: unknown;
  generatedAt: string;
}

@Injectable()
export class ExporterService {
  constructor(private readonly prisma: PrismaService) {}

  private escapeHtml(value: unknown): string {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  async buildProjectBundle(
    projectId: string,
    apiBaseUrl = process.env.PUBLIC_API_URL || "http://localhost:4000/api"
  ): Promise<ExportedStorefrontBundle> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        products: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project ${projectId} not found`);
    }

    const blocks = Array.isArray(project.astJson)
      ? (project.astJson as Array<Record<string, any>>)
      : [];

    const renderedSections = blocks
      .map((block) => {
        const p = block.props || {};
        if (block.type === "hero") {
          return `<section class="hero">
            <h1>${this.escapeHtml(p.headline || project.name)}</h1>
            <p>${this.escapeHtml(p.subheadline || "Instant Pi Network checkout powered by Pi SDK v2.")}</p>
          </section>`;
        }
        if (block.type === "pi_ad_banner") {
          const pct = Number(p.discountPct ?? 10);
          return `<section class="ad-banner">
            <div>
              <strong>Pi Ad Network Reward</strong>
              <p>${this.escapeHtml(p.headline || `Watch a Pi Ad to unlock ${pct}% off`)}</p>
            </div>
            <button type="button" onclick="window.claimPiAdReward(${pct})">${this.escapeHtml(p.ctaLabel || `Claim ${pct}% Off`)}</button>
          </section>`;
        }
        return "";
      })
      .join("\n");

    const catalogHtml = project.products
      .map(
        (prod) => `<article class="sku-card">
          <h3>${this.escapeHtml(prod.title)}</h3>
          <p>${this.escapeHtml(prod.description || "")}</p>
          <div class="sku-footer">
            <span class="price">π ${Number(prod.pricePi).toFixed(4)}</span>
            <button type="button" onclick="window.payWithPi('${this.escapeHtml(prod.id)}', '${this.escapeHtml(prod.title)}', ${Number(prod.pricePi)})">
              Pay with Pi
            </button>
          </div>
        </article>`
      )
      .join("\n");

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${this.escapeHtml(project.name)} | PiNet Storefront</title>
  <script src="https://sdk.minepi.com/pi-sdk.js"></script>
  <style>
    body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#020617;color:#f8fafc;padding:24px}
    .wrap{max-width:960px;margin:0 auto;display:grid;gap:20px}
    .hero,.ad-banner,.sku-card{background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:20px}
    .ad-banner{display:flex;justify-content:space-between;align-items:center;gap:12px;border-color:#7c3aed66}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
    .sku-footer{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
    .price{color:#c084fc;font-weight:700;font-family:monospace}
    button{background:#7c3aed;color:#fff;border:0;border-radius:8px;padding:9px 14px;font-weight:600;cursor:pointer}
  </style>
</head>
<body>
  <main class="wrap">
    ${renderedSections}
    <section class="grid">${catalogHtml}</section>
  </main>
  <script>
    const API_BASE = ${JSON.stringify(apiBaseUrl)};
    const PROJECT_ID = ${JSON.stringify(project.id)};
    window.__PI_STOREFRONT_AST__ = ${JSON.stringify(blocks)};
    let activeCoupon = null;
    let pioneer = null;

    if (window.Pi) {
      window.Pi.init({ version: "2.0", sandbox: ${process.env.PI_SANDBOX !== "false"} });
    }

    async function ensureAuth() {
      if (pioneer || !window.Pi) return pioneer;
      const auth = await window.Pi.authenticate(["username", "payments"]);
      pioneer = auth.user;
      return pioneer;
    }

    window.claimPiAdReward = async function(discountPct) {
      const user = await ensureAuth();
      if (!user) return alert("Open inside Pi Browser to claim Pi Ad rewards.");
      if (window.Pi && window.Pi.Ads) {
        await window.Pi.Ads.showAd("rewarded");
      }
      const res = await fetch(API_BASE + "/pi/ad-reward", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pioneerUid: user.uid, projectId: PROJECT_ID, discountPct })
      });
      const data = await res.json();
      activeCoupon = data.coupon || null;
      if (activeCoupon) alert("Applied Pi Ad coupon: " + activeCoupon.code);
    };

    window.payWithPi = async function(productId, title, amountPi) {
      const user = await ensureAuth();
      if (!window.Pi) return alert("Pi SDK unavailable outside Pi Browser.");
      window.Pi.createPayment({
        amount: amountPi,
        memo: title,
        metadata: { projectId: PROJECT_ID, productId }
      }, {
        onReadyForServerApproval: async (paymentId) => {
          await fetch(API_BASE + "/pi/approve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId,
              projectId: PROJECT_ID,
              productId,
              amountPi,
              pioneerUid: user && user.uid,
              pioneerUsername: user && user.username,
              coupon: activeCoupon
            })
          });
        },
        onReadyForServerCompletion: async (paymentId, txid) => {
          await fetch(API_BASE + "/pi/complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paymentId, txid, quantity: 1 })
          });
          activeCoupon = null;
          alert("Pi payment completed: " + txid);
        },
        onCancel: () => {},
        onError: (err) => console.error(err)
      });
    };
  </script>
</body>
</html>`;

    return {
      projectId: project.id,
      slug: project.slug,
      filename: `${project.slug}.html`,
      html,
      astJson: blocks,
      generatedAt: new Date().toISOString(),
    };
  }

  async buildGoogleSitesEmbedSnippet(projectId: string, apiBaseUrl?: string) {
    const bundle = await this.buildProjectBundle(projectId, apiBaseUrl);
    return {
      projectId: bundle.projectId,
      slug: bundle.slug,
      embedHtml: bundle.html,
    };
  }
}


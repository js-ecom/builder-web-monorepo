import React from "react";

export interface DesktopAstBlock {
  id: string;
  type: string;
  props: Record<string, any>;
}

interface DesktopStorefrontPreviewProps {
  slug: string;
  blocks: DesktopAstBlock[];
  accentColor?: string;
}

export function DesktopStorefrontPreview({
  slug,
  blocks,
  accentColor = "#7C3AED",
}: DesktopStorefrontPreviewProps) {
  if (blocks.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
        <p className="text-sm font-medium text-slate-300">No storefront sections yet</p>
        <p className="text-xs mt-1 max-w-sm">
          Enter a prompt above to generate an AI storefront layout for{" "}
          <span className="font-mono text-purple-300">{slug}.pinet.com</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400">
        <span className="font-mono">https://{slug}.pinet.com</span>
        <span className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
          Pi SDK v2 Ready
        </span>
      </div>

      {blocks.map((block) => {
        const p = block.props || {};

        if (block.type === "hero") {
          return (
            <section
              key={block.id}
              className="p-8 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-purple-950/30 to-slate-900 space-y-3"
            >
              <h2 className="text-2xl font-bold">{p.headline || "Welcome to our Pi Store"}</h2>
              <p className="text-sm text-slate-300 max-w-xl">
                {p.subheadline || "Instant Pioneer checkout powered by Pi Network."}
              </p>
              <button
                type="button"
                style={{ backgroundColor: accentColor }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white"
              >
                {p.ctaLabel || "Browse Catalog"}
              </button>
            </section>
          );
        }

        if (block.type === "pi_ad_banner") {
          return (
            <section
              key={block.id}
              className="p-5 rounded-xl border border-purple-500/30 bg-purple-950/30 flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-purple-300">
                  Pi Ad Network • Rewarded
                </span>
                <h3 className="text-base font-semibold">
                  {p.headline || `Watch a Pi Ad to unlock ${p.discountPct ?? 10}% off`}
                </h3>
              </div>
              <span
                style={{ backgroundColor: accentColor }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white whitespace-nowrap"
              >
                {p.ctaLabel || `Claim ${p.discountPct ?? 10}% Off`}
              </span>
            </section>
          );
        }

        if (block.type === "product_grid") {
          const products: Array<Record<string, any>> = Array.isArray(p.products)
            ? p.products
            : [];
          return (
            <section key={block.id} className="space-y-3">
              <h3 className="text-base font-bold">{p.heading || "Featured Products"}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h4 className="text-sm font-semibold">{item.title || "Product"}</h4>
                      {item.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <span className="text-xs font-mono font-bold text-purple-300">
                        π {item.pricePi ?? 1}
                      </span>
                      <span
                        style={{ backgroundColor: accentColor }}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white"
                      >
                        Pay with Pi
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        return (
          <section
            key={block.id}
            className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs"
          >
            <span className="font-mono text-purple-300 uppercase">{block.type}</span>
            <pre className="mt-2 text-slate-400 overflow-x-auto">
              {JSON.stringify(p, null, 2)}
            </pre>
          </section>
        );
      })}
    </div>
  );
}


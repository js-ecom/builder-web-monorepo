import type { ReactNode } from "react";

export default function SitesLayout({ children }: { children: ReactNode }) {
  return (
    <div
      style={
        {
          "--font-inter": "'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          "--font-mono": "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          "--font-display": "'Space Grotesk', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
        } as React.CSSProperties
      }
      className="min-h-screen bg-slate-950 text-slate-50 antialiased"
    >
      {children}
    </div>
  );
}

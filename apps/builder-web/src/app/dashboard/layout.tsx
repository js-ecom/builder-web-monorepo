import React from "react";
import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row antialiased selection:bg-purple-500 selection:text-white">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/50 backdrop-blur-md p-6 flex flex-col justify-between">
        <div className="space-y-8">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center font-black text-lg shadow-lg shadow-purple-600/30">
              π
            </div>
            <div>
              <span className="font-bold text-base tracking-tight">Pi AI Studio</span>
              <span className="block text-[10px] text-purple-400 font-mono uppercase tracking-wider">
                Workspace
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 text-sm font-medium">
            <Link
              href="/projects"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-purple-600/10 text-purple-300 border border-purple-500/20 transition"
            >
              <span>📂 Storefront Projects</span>
            </Link>
            <Link
              href="/analytics"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
            >
              <span>📊 Pi & Ad Analytics</span>
            </Link>
            <Link
              href="/settings"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
            >
              <span>⚙️ Global Settings</span>
            </Link>
          </nav>
        </div>

        {/* User Profile Card Footer */}
        <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-purple-400">
              π
            </div>
            <div>
              <span className="block text-xs font-semibold">Pioneer Creator</span>
              <span className="block text-[10px] text-slate-500 font-mono">Mainnet Active</span>
            </div>
          </div>
          <a href="/login" className="text-xs text-slate-500 hover:text-red-400 transition">
            Logout
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}


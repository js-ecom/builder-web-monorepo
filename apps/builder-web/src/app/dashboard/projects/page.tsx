"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface StorefrontProject {
  id: string;
  name: string;
  subdomain: string;
  template: string;
  status: "Published" | "Draft";
}

const SAMPLE_PROJECTS: StorefrontProject[] = [
  {
    id: "pinet-genesis",
    name: "PiNet Genesis Drop",
    subdomain: "genesis",
    template: "Genesis Drop Kit",
    status: "Published",
  },
  {
    id: "pinet-rewards",
    name: "Rewarded Pi Coupon Store",
    subdomain: "rewards",
    template: "Rewarded Ad Store Kit",
    status: "Draft",
  },
];

export default function DashboardProjectsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState<StorefrontProject[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setProjects(SAMPLE_PROJECTS);
      setIsLoading(false);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">PiNet Projects</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage multi-tenant storefronts, visual AST editors, and live Pi checkouts.
          </p>
        </div>
        <Link
          href="/editor"
          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-semibold"
        >
          Open Visual Editor
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-slate-500">
          Loading your PiNet projects...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">{proj.name}</h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-emerald-300">
                    {proj.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-mono">
                  /sites/{proj.subdomain} • {proj.template}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold">
                <Link
                  href={`/editor/${proj.id}`}
                  className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500"
                >
                  Edit AST
                </Link>
                <Link
                  href={`/store/${proj.id}`}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
                >
                  View Store
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


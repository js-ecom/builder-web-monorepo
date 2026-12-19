"use client";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3 text-center">
        <h2 className="text-lg font-semibold">Page Not Found</h2>
        <p className="text-sm text-slate-300">
          The requested page or storefront route could not be found.
        </p>
      </div>
    </div>
  );
}

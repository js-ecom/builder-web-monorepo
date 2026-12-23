import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | JS AI Website Builder",
  description:
    "Privacy Policy for JS AI Website Builder, covering Pi Network Sign-In, two-phase Pi checkout, rewarded ad coupons, and storefront data.",
};

const EFFECTIVE_DATE = "December 22, 2026";
const SUPPORT_EMAIL = "support@jsecommerce.vercel.app";

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-14 text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Legal Documentation
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Effective Date: <time dateTime="2026-12-22">{EFFECTIVE_DATE}</time>{" "}
          &middot; Application: JS AI Website Builder (JS Ecommerce / js1-99c2)
        </p>
      </header>

      <article className="mt-10 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
        <p>
          This Privacy Policy explains how JS AI Website Builder (&ldquo;we,&rdquo;
          &ldquo;us,&rdquo; or &ldquo;our&rdquo;) collects, uses, and protects
          information when you use our website builder, storefront studio, and
          related services (the &ldquo;Service&rdquo;) via a web browser or the Pi
          Browser.
        </p>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            1. Information We Collect
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Pi Account Information:</strong> When you authenticate via Pi
              Network SDK / Pi Sign-In, we receive your Pi <code>uid</code>,{" "}
              <code>username</code>, and access token with your explicit consent.
              We never receive or store your Pi Wallet passphrase, private keys,
              or password.
            </li>
            <li>
              <strong>Storefront &amp; User Content:</strong> Websites, AST block
              layouts, product listings, images, text prompts, and store
              configurations you create or publish.
            </li>
            <li>
              <strong>Transaction &amp; Payment Metadata:</strong> Records of Pi
              payments initiated through the Service (payment IDs, transaction
              hashes, order amounts, statuses, and fulfillment logs) used to
              complete two-phase checkout and prevent duplicate orders.
            </li>
            <li>
              <strong>Ad &amp; Reward Data:</strong> Server-verified completion
              events when you voluntarily view a rewarded ad via the Pi Ad
              Network to unlock coupons or builder credits.
            </li>
            <li>
              <strong>Technical &amp; Security Data:</strong> Request metadata (IP
              address, browser/user-agent, timestamps) and session cookies or
              storage strictly required for authentication and abuse prevention.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Authenticate sessions and manage projects, subdomains, and storefronts.</li>
            <li>Verify and fulfill Pi Network payments and atomic inventory updates.</li>
            <li>Issue and validate Pi Ad Network rewarded coupons.</li>
            <li>Generate and edit storefront blocks in response to your prompts.</li>
            <li>Detect fraud, enforce rate limits, and comply with applicable law.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            3. Sharing of Information
          </h2>
          <p>
            We do not sell personal information. We share data only as needed
            with:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Pi Network:</strong> For authentication, payment approval/completion,
              ad verification, and ecosystem compliance.
            </li>
            <li>
              <strong>Infrastructure Providers:</strong> Hosting, edge delivery, and
              database vendors (such as Vercel and managed PostgreSQL/Redis
              services) operating under confidentiality obligations.
            </li>
            <li>
              <strong>Legal Authorities:</strong> When required by law, subpoena, or
              valid regulatory request.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            4. Data Retention, Security &amp; Deletion
          </h2>
          <p>
            All traffic is encrypted in transit over HTTPS/TLS, and server-side
            secrets (such as coupon signing and payment keys) are never exposed
            to client bundles. Account and project records persist while active;
            transaction records may be retained longer for accounting or dispute
            resolution.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            5. Age Requirements &amp; Policy Updates
          </h2>
          <p>
            The Service is not intended for users under 13 (or the minimum age
            required for Pi Network in your jurisdiction). Material updates will
            be reflected by updating the Effective Date on this page.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            6. Contact
          </h2>
          <p>
            For privacy inquiries or deletion requests, contact{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-medium text-indigo-600 underline underline-offset-4 dark:text-indigo-400"
            >
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </section>
      </article>

      <footer className="mt-12 flex items-center justify-between border-t border-slate-200 pt-6 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          &larr; Back to Builder
        </Link>
        <Link href="/terms" className="font-medium hover:underline">
          Terms of Service &rarr;
        </Link>
      </footer>
    </main>
  );
}

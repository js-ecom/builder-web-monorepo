import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | JS AI Website Builder",
  description:
    "Terms of Service for JS AI Website Builder, covering Pi Network compliance, storefronts, payments, and rewarded coupons.",
};

const EFFECTIVE_DATE = "December 22, 2026";
const SUPPORT_EMAIL = "support@jsecommerce.vercel.app";

export default function TermsOfServicePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-14 text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Legal Documentation
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Effective Date: <time dateTime="2026-12-22">{EFFECTIVE_DATE}</time>{" "}
          &middot; Application: JS AI Website Builder (JS Ecommerce / js1-99c2)
        </p>
      </header>

      <article className="mt-10 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
        <p>
          By accessing or using JS AI Website Builder (the &ldquo;Service&rdquo;),
          you agree to these Terms of Service (&ldquo;Terms&rdquo;). If you do
          not agree, do not use the Service.
        </p>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            1. Eligibility &amp; Pi Network Compliance
          </h2>
          <p>
            To use Pi-integrated sign-in, payments, or rewarded ads, you must
            maintain a valid Pi Network account and comply with Pi Network Terms
            of Service and developer ecosystem rules.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            2. Accounts &amp; Wallet Security
          </h2>
          <p>
            You are solely responsible for safeguarding your Pi Wallet, devices,
            and credentials. We are not liable for unauthorized access caused by
            compromised accounts or exposed passphrases.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            3. Acceptable Use &amp; Storefront Content
          </h2>
          <p>
            You retain rights to your original designs and listings, but must not
            publish storefronts that:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Violate applicable laws, sanctions, or consumer protections.</li>
            <li>Offer counterfeit, illegal, regulated, or prohibited goods.</li>
            <li>Infringe third-party copyrights, trademarks, or IP rights.</li>
            <li>Distribute malware, phishing pages, deceptive checkouts, or spam.</li>
          </ul>
          <p>
            We may suspend or remove offending projects or accounts without prior
            notice.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            4. Payments &amp; Merchant Responsibility
          </h2>
          <p>
            On-chain Pi transactions (Testnet or Mainnet, as configured) are
            final and irreversible once confirmed. Store owners are independently
            responsible for fulfillment, shipping, taxes, support, and refunds.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            5. Rewarded Ads &amp; Coupons
          </h2>
          <p>
            Coupons unlocked via Pi Ad Network rewarded ads require server-side
            verification, have no cash value, may expire, and may be revoked if
            abused or automated.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            6. Intellectual Property, Disclaimers &amp; Liability
          </h2>
          <p>
            Platform code, templates, and UI blocks remain our property under a
            limited, revocable license. The Service is provided &ldquo;as
            is&rdquo; without warranties; to the maximum extent permitted by
            law, we are not liable for indirect, incidental, or consequential
            damages, lost profits, or blockchain losses.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            7. Changes &amp; Contact
          </h2>
          <p>
            Continued use after updates to these Terms constitutes acceptance.
            Questions can be sent to{" "}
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
        <Link href="/privacy" className="font-medium hover:underline">
          &larr; Privacy Policy
        </Link>
        <Link href="/" className="hover:underline">
          Back to Builder &rarr;
        </Link>
      </footer>
    </main>
  );
}

import React, { useState } from "react";
import type { StorefrontProductItem } from "@jsweb/templates-kit";

export interface HeroBlockProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  badge?: string;
  imageUrl?: string;
  [key: string]: unknown;
}

export interface ProductGridBlockProps {
  heading?: string;
  columns?: number;
  products?: StorefrontProductItem[];
  [key: string]: unknown;
}

export interface PiAdBannerBlockProps {
  label?: string;
  description?: string;
  discountPct?: number;
  adType?: "rewarded" | "interstitial";
  [key: string]: unknown;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqBlockProps {
  heading?: string;
  items?: FaqItem[];
  [key: string]: unknown;
}

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterBlockProps {
  brandName?: string;
  copyright?: string;
  links?: FooterLinkItem[];
  [key: string]: unknown;
}

export function HeroBlock({
  props,
  onCtaClick,
}: {
  props: HeroBlockProps;
  onCtaClick?: () => void;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center space-y-4">
      {props.badge ? (
        <span className="inline-block rounded-full bg-purple-500/20 px-3 py-1 text-xs font-mono text-purple-300">
          {String(props.badge)}
        </span>
      ) : null}
      <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
        {String(props.title ?? "PiNet Storefront")}
      </h1>
      <p className="mx-auto max-w-2xl text-sm md:text-base opacity-80">
        {String(props.subtitle ?? "Instant Pi Network commerce and rewards.")}
      </p>
      {props.ctaText ? (
        <div className="pt-2">
          <button
            type="button"
            onClick={onCtaClick}
            className="rounded-lg bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-500 transition"
          >
            {String(props.ctaText)}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function ProductGridBlock({
  props,
  activeDiscountPct,
  onSelectProduct,
}: {
  props: ProductGridBlockProps;
  activeDiscountPct?: number;
  onSelectProduct?: (product: StorefrontProductItem) => void;
}) {
  const products = props.products ?? [];
  const cols = props.columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3";
  const multiplier =
    activeDiscountPct && activeDiscountPct > 0
      ? Math.max(0, 1 - activeDiscountPct / 100)
      : 1;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">{String(props.heading ?? "Featured Products")}</h2>
      <div className={`grid grid-cols-1 ${cols} gap-4`}>
        {products.map((item) => {
          const discountedPrice = Number((item.pricePi * multiplier).toFixed(4));
          return (
            <div
              key={item.id}
              onClick={() => onSelectProduct?.(item)}
              className="cursor-pointer rounded-xl border border-white/10 bg-white/5 p-4 hover:border-purple-400/50 transition space-y-2"
            >
              <div className="font-semibold">{item.title}</div>
              {item.description ? (
                <p className="text-xs opacity-75 line-clamp-2">{item.description}</p>
              ) : null}
              <div className="text-sm font-mono text-purple-300">
                {discountedPrice} Pi
                {activeDiscountPct && activeDiscountPct > 0 ? (
                  <span className="ml-2 text-xs opacity-60 line-through">
                    {item.pricePi} Pi
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function PiAdBannerBlock({
  props,
  activeDiscountPct,
  onClaimReward,
}: {
  props: PiAdBannerBlockProps;
  activeDiscountPct?: number;
  onClaimReward?: (discountPct: number) => void;
}) {
  const discountPct = Number(props.discountPct ?? 10);

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-purple-400/30 bg-purple-950/20 p-4">
      <div className="space-y-1">
        <div className="text-sm font-semibold">
          {String(props.label ?? "Watch a Pi Ad for an Instant Discount")}
        </div>
        {props.description ? (
          <div className="text-xs opacity-75">{String(props.description)}</div>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => onClaimReward?.(discountPct)}
        className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-mono font-semibold text-white hover:bg-purple-500 transition"
      >
        {activeDiscountPct ? `${activeDiscountPct}% Discount Active` : `Claim ${discountPct}% Off`}
      </button>
    </section>
  );
}

export function FaqBlock({ props }: { props: FaqBlockProps }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const items = props.items ?? [];

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">{String(props.heading ?? "Frequently Asked Questions")}</h2>
      <div className="space-y-2">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={`${item.question}-${idx}`}
              className="rounded-xl border border-white/10 bg-white/5 p-4"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between text-left text-sm font-semibold"
              >
                <span>{item.question}</span>
                <span className="font-mono text-xs opacity-70">{isOpen ? "-" : "+"}</span>
              </button>
              {isOpen ? <p className="mt-2 text-xs opacity-80">{item.answer}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function FooterBlock({ props }: { props: FooterBlockProps }) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs opacity-75">
      <div>
        {String(
          props.copyright ?? `${props.brandName ?? "PiNet Storefront"} — Powered by Pi Network`
        )}
      </div>
      <div className="flex items-center gap-4">
        {(props.links ?? []).map((link, idx) => (
          <a key={`${link.href}-${idx}`} href={link.href} className="hover:underline">
            {link.label}
          </a>
        ))}
      </div>
    </footer>
  );
}


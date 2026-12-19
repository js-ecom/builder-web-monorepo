"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface StorefrontCartItem {
  id: string;
  productId?: string;
  projectId?: string;
  title: string;
  description?: string;
  pricePi: number;
  priceUsd?: number | null;
  imageUrl?: string;
  quantity: number;
}

export type CartItem = StorefrontCartItem;

export interface AppliedPiAdCoupon {
  code: string;
  discountPct: number;
  appliedAt: string;
  expiresAt?: string;
  projectId?: string;
  note?: string | null;
}

export type StorefrontCoupon = AppliedPiAdCoupon;

export interface StorefrontCartState {
  items: CartItem[];
  projectId: string | null;
  isOpen: boolean;
  isDrawerOpen: boolean;
  discountPct: number;
  couponCode: string | null;
  coupon: StorefrontCoupon | null;
  appliedCoupon: AppliedPiAdCoupon | null;
  lastRewardNote: string | null;

  setProjectScope: (projectId: string | null) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  setDrawerOpen: (open: boolean) => void;

  addItem: (
    item: Omit<CartItem, "quantity"> & { quantity?: number }
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;

  applyAdCoupon: (
    coupon: {
      code: string;
      discountPct: number;
      expiresAt?: string;
      projectId?: string;
    },
    note?: string | null
  ) => void;
  clearCoupon: () => void;
  clearDiscount: () => void;
  isCouponExpired: () => boolean;

  getItemCount: () => number;
  getSubtotalPi: () => number;
  getEffectiveDiscountPct: () => number;
  getDiscountAmountPi: () => number;
  getTotalPi: () => number;
}

const noopStorage: Storage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
  key: () => null,
  length: 0,
};

export const useStorefrontCartStore = create<StorefrontCartState>()(
  persist(
    (set, get) => ({
      items: [],
      projectId: null,
      isOpen: false,
      isDrawerOpen: false,
      discountPct: 0,
      couponCode: null,
      coupon: null,
      appliedCoupon: null,
      lastRewardNote: null,

      setProjectScope: (projectId) => {
        const currentProjectId = get().projectId;
        if (currentProjectId && projectId && currentProjectId !== projectId) {
          set({
            projectId,
            items: [],
            discountPct: 0,
            couponCode: null,
            coupon: null,
            appliedCoupon: null,
            lastRewardNote: null,
          });
          return;
        }
        set({ projectId });
      },

      openDrawer: () => set({ isOpen: true, isDrawerOpen: true }),
      closeDrawer: () => set({ isOpen: false, isDrawerOpen: false }),
      setDrawerOpen: (open) => set({ isOpen: open, isDrawerOpen: open }),

      addItem: (incoming) => {
        const qtyToAdd = Math.max(1, Number(incoming.quantity ?? 1));
        const normalizedId = incoming.id || incoming.productId || incoming.title;

        set((state) => {
          const idx = state.items.findIndex(
            (existing) =>
              existing.id === normalizedId ||
              (Boolean(incoming.productId) && existing.productId === incoming.productId)
          );

          if (idx >= 0) {
            const nextItems = [...state.items];
            nextItems[idx] = {
              ...nextItems[idx],
              quantity: nextItems[idx].quantity + qtyToAdd,
            };
            return { items: nextItems };
          }

          const newItem: CartItem = {
            ...incoming,
            id: normalizedId,
            productId: incoming.productId ?? normalizedId,
            projectId: incoming.projectId ?? state.projectId ?? undefined,
            quantity: qtyToAdd,
          };

          return { items: [...state.items, newItem] };
        });
      },

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id && item.productId !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (item) => item.id !== id && item.productId !== id
              ),
            };
          }
          return {
            items: state.items.map((item) =>
              item.id === id || item.productId === id ? { ...item, quantity } : item
            ),
          };
        }),

      clearCart: () =>
        set({
          items: [],
        }),

      applyAdCoupon: (coupon, note = null) => {
        const clampedPct = Math.max(0, Math.min(100, Number(coupon.discountPct || 0)));
        const applied: AppliedPiAdCoupon = {
          code: coupon.code,
          discountPct: clampedPct,
          appliedAt: new Date().toISOString(),
          expiresAt: coupon.expiresAt,
          projectId: coupon.projectId ?? get().projectId ?? undefined,
          note: note ?? `${clampedPct}% Pi Ad reward unlocked`,
        };

        set({
          coupon: applied,
          couponCode: coupon.code,
          discountPct: clampedPct,
          appliedCoupon: applied,
          lastRewardNote: applied.note,
        });
      },

      clearCoupon: () =>
        set({
          coupon: null,
          couponCode: null,
          discountPct: 0,
          appliedCoupon: null,
          lastRewardNote: null,
        }),

      clearDiscount: () =>
        set({
          coupon: null,
          couponCode: null,
          discountPct: 0,
          appliedCoupon: null,
          lastRewardNote: null,
        }),

      isCouponExpired: () => {
        const activeCoupon = get().coupon ?? get().appliedCoupon;
        if (!activeCoupon?.expiresAt) {
          return false;
        }
        const expiresMs = Date.parse(activeCoupon.expiresAt);
        return !Number.isNaN(expiresMs) && expiresMs <= Date.now();
      },

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + Math.max(1, Number(item.quantity || 1)), 0),

      getSubtotalPi: () => {
        const raw = get().items.reduce(
          (sum, item) =>
            sum + Number(item.pricePi || 0) * Math.max(1, Number(item.quantity || 1)),
          0
        );
        return Number(raw.toFixed(4));
      },

      getEffectiveDiscountPct: () => {
        if (get().isCouponExpired()) {
          return 0;
        }
        const activeCoupon = get().coupon ?? get().appliedCoupon;
        const pct = activeCoupon?.discountPct ?? get().discountPct ?? 0;
        return Math.max(0, Math.min(100, Number(pct)));
      },

      getDiscountAmountPi: () => {
        const subtotal = get().getSubtotalPi();
        const pct = get().getEffectiveDiscountPct();
        return Number(((subtotal * pct) / 100).toFixed(4));
      },

      getTotalPi: () => {
        const subtotal = get().getSubtotalPi();
        const discount = get().getDiscountAmountPi();
        return Number(Math.max(0, subtotal - discount).toFixed(4));
      },
    }),
    {
      name: "pinet-storefront-cart-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({
        items: state.items,
        projectId: state.projectId,
        discountPct: state.discountPct,
        couponCode: state.couponCode,
        coupon: state.coupon,
        appliedCoupon: state.appliedCoupon,
        lastRewardNote: state.lastRewardNote,
      }),
    }
  )
);
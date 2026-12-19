import { create } from "zustand";
import {
  fetchProjectOrders,
  fetchProjectProducts,
  MobilePiOrder,
  MobileProduct,
  updateProductStock,
} from "../lib/apiClient";
import { getSecureItem, setSecureItem } from "../lib/storage";

const FALLBACK_PROJECT_ID =
  process.env.EXPO_PUBLIC_DEFAULT_PROJECT_ID || "demo-project";

interface MerchantStoreState {
  projectId: string;
  orders: MobilePiOrder[];
  products: MobileProduct[];
  isLoading: boolean;
  error: string | null;

  hydrateProjectScope: () => Promise<void>;
  setProjectId: (projectId: string) => Promise<void>;
  refreshAll: () => Promise<void>;
  adjustStock: (productId: string, delta: number) => Promise<void>;
  getCompletedRevenuePi: () => number;
}

export const useMerchantStore = create<MerchantStoreState>((set, get) => ({
  projectId: FALLBACK_PROJECT_ID,
  orders: [],
  products: [],
  isLoading: false,
  error: null,

  hydrateProjectScope: async () => {
    const saved = await getSecureItem("active_project_id");
    if (saved) {
      set({ projectId: saved });
    }
    await get().refreshAll();
  },

  setProjectId: async (projectId) => {
    await setSecureItem("active_project_id", projectId);
    set({ projectId, orders: [], products: [] });
    await get().refreshAll();
  },

  refreshAll: async () => {
    const { projectId } = get();
    set({ isLoading: true, error: null });
    try {
      const [orders, products] = await Promise.all([
        fetchProjectOrders(projectId),
        fetchProjectProducts(projectId),
      ]);
      set({ orders, products, isLoading: false });
    } catch (err: any) {
      set({
        isLoading: false,
        error: err?.message || "Unable to sync with PiNet API Gateway.",
      });
    }
  },

  adjustStock: async (productId, delta) => {
    const { projectId, products } = get();
    const target = products.find((p) => p.id === productId);
    if (!target) return;

    const nextCount = Math.max(0, target.inventoryCount + delta);
    if (nextCount === target.inventoryCount) return;

    set({
      products: products.map((p) =>
        p.id === productId ? { ...p, inventoryCount: nextCount } : p
      ),
    });

    try {
      const updated = await updateProductStock(projectId, productId, nextCount);
      set((state) => ({
        products: state.products.map((p) => (p.id === productId ? updated : p)),
      }));
    } catch (err: any) {
      set((state) => ({
        products: state.products.map((p) =>
          p.id === productId ? { ...p, inventoryCount: target.inventoryCount } : p
        ),
        error: err?.message || "Failed to update SKU stock.",
      }));
    }
  },

  getCompletedRevenuePi: () => {
    return get()
      .orders.filter((o) => o.status === "COMPLETED")
      .reduce((sum, o) => sum + Number(o.amountPi || 0), 0);
  },
}));


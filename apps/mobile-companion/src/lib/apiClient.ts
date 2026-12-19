import { getSecureItem } from "./storage";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000/api";

export interface MobilePiOrder {
  id: string;
  piPaymentId: string;
  txid: string | null;
  pioneerUid: string | null;
  pioneerUsername: string | null;
  amountPi: string;
  discountPct: number;
  couponCode: string | null;
  status: "PENDING_APPROVAL" | "APPROVED" | "COMPLETED" | "FAILED";
  createdAt: string;
  completedAt: string | null;
}

export interface MobileProduct {
  id: string;
  title: string;
  pricePi: string;
  inventoryCount: number;
}

async function buildHeaders(): Promise<Record<string, string>> {
  const token = await getSecureItem("merchant_jwt");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchProjectOrders(projectId: string): Promise<MobilePiOrder[]> {
  const res = await fetch(`${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/orders`, {
    headers: await buildHeaders(),
  });
  if (!res.ok) throw new Error(`Failed to fetch orders (${res.status})`);
  return res.json();
}

export async function fetchProjectProducts(projectId: string): Promise<MobileProduct[]> {
  const res = await fetch(`${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/products`, {
    headers: await buildHeaders(),
  });
  if (!res.ok) throw new Error(`Failed to fetch products (${res.status})`);
  return res.json();
}

export async function updateProductStock(
  projectId: string,
  productId: string,
  inventoryCount: number
): Promise<MobileProduct> {
  const res = await fetch(
    `${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/products/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      headers: await buildHeaders(),
      body: JSON.stringify({ inventoryCount }),
    }
  );
  if (!res.ok) throw new Error(`Failed to update inventory (${res.status})`);
  return res.json();
}

export async function triggerMobileAiLayout(
  projectId: string,
  prompt: string
): Promise<{ blocks: unknown[] }> {
  const res = await fetch(`${API_BASE_URL}/ai/generate-layout`, {
    method: "POST",
    headers: await buildHeaders(),
    body: JSON.stringify({ projectId, prompt }),
  });
  if (!res.ok) throw new Error(`AI generation failed (${res.status})`);
  return res.json();
}


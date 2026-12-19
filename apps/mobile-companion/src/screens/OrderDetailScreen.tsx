import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useMerchantStore } from "../store/useMerchantStore";

const PI_EXPLORER_BASE =
  process.env.EXPO_PUBLIC_PI_EXPLORER_URL || "https://blockexplorer.minepi.com/tx";

interface OrderDetailScreenProps {
  orderId: string;
}

export function OrderDetailScreen({ orderId }: OrderDetailScreenProps) {
  const orders = useMerchantStore((s) => s.orders);
  const isLoading = useMerchantStore((s) => s.isLoading);
  const refreshAll = useMerchantStore((s) => s.refreshAll);

  const order = orders.find((o) => o.id === orderId) ?? null;

  useEffect(() => {
    if (!order && !isLoading) {
      refreshAll();
    }
  }, [order, isLoading, refreshAll]);

  if (isLoading && !order) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#a855f7" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>PiOrder record not found.</Text>
      </View>
    );
  }

  const netPi = Number(order.amountPi || 0);
  const hasDiscount = order.discountPct > 0;
  const originalSubtotalPi = hasDiscount
    ? netPi / (1 - order.discountPct / 100)
    : netPi;

  const openBlockExplorer = () => {
    if (!order.txid) return;
    Linking.openURL(`${PI_EXPLORER_BASE}/${encodeURIComponent(order.txid)}`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>Settled Amount</Text>
        <Text style={styles.heroAmount}>π {netPi.toFixed(4)}</Text>
        <View
          style={[
            styles.statusPill,
            order.status === "COMPLETED"
              ? styles.statusCompleted
              : order.status === "FAILED"
                ? styles.statusFailed
                : styles.statusPending,
          ]}
        >
          <Text style={styles.statusPillText}>{order.status}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Payment & Blockchain Proof</Text>
        <DetailRow label="Pi Payment ID" value={order.piPaymentId} mono />
        <DetailRow
          label="Transaction ID (txid)"
          value={order.txid || "Pending on-chain broadcast"}
          mono
        />
        <DetailRow
          label="Pioneer"
          value={order.pioneerUsername || order.pioneerUid || "Anonymous Pioneer"}
        />

        {order.txid && (
          <Pressable style={styles.explorerBtn} onPress={openBlockExplorer}>
            <Text style={styles.explorerBtnText}>View on Pi Blockexplorer</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Pricing & Pi Ad Coupon</Text>
        <DetailRow
          label="Original Subtotal"
          value={`π ${originalSubtotalPi.toFixed(4)}`}
          mono
        />
        <DetailRow
          label="Pi Ad Reward Coupon"
          value={
            order.couponCode
              ? `${order.couponCode} (-${order.discountPct}%)`
              : "None applied"
          }
          mono={Boolean(order.couponCode)}
        />
        <DetailRow label="Net Paid" value={`π ${netPi.toFixed(4)}`} mono />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Timeline</Text>
        <DetailRow
          label="Created"
          value={new Date(order.createdAt).toLocaleString()}
        />
        <DetailRow
          label="Completed"
          value={
            order.completedAt
              ? new Date(order.completedAt).toLocaleString()
              : "Not yet completed"
          }
        />
      </View>
    </ScrollView>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, mono && styles.mono]} selectable>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#020617" },
  content: { padding: 16, gap: 14 },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#020617",
    padding: 24,
  },
  errorText: { color: "#f87171", fontSize: 14, textAlign: "center" },
  heroCard: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    alignItems: "center",
    gap: 8,
  },
  heroLabel: { color: "#94a3b8", fontSize: 12, textTransform: "uppercase" },
  heroAmount: { color: "#c084fc", fontSize: 30, fontWeight: "800" },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusCompleted: { backgroundColor: "#064e3b" },
  statusFailed: { backgroundColor: "#7f1d1d" },
  statusPending: { backgroundColor: "#312e81" },
  statusPillText: { color: "#f8fafc", fontSize: 11, fontWeight: "700" },
  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    gap: 10,
  },
  cardHeading: {
    color: "#f8fafc",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  rowLabel: { color: "#94a3b8", fontSize: 12, flexShrink: 0 },
  rowValue: {
    color: "#e2e8f0",
    fontSize: 12,
    textAlign: "right",
    flex: 1,
  },
  mono: { fontFamily: "monospace" },
  explorerBtn: {
    marginTop: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#7c3aed",
    alignItems: "center",
  },
  explorerBtnText: { color: "#ffffff", fontSize: 12, fontWeight: "700" },
});


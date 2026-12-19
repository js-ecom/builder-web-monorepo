import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useMerchantStore } from "../store/useMerchantStore";

export function MerchantDashboardScreen() {
  const router = useRouter();
  const projectId = useMerchantStore((s) => s.projectId);
  const orders = useMerchantStore((s) => s.orders);
  const products = useMerchantStore((s) => s.products);
  const isLoading = useMerchantStore((s) => s.isLoading);
  const error = useMerchantStore((s) => s.error);
  const hydrateProjectScope = useMerchantStore((s) => s.hydrateProjectScope);
  const setProjectId = useMerchantStore((s) => s.setProjectId);
  const refreshAll = useMerchantStore((s) => s.refreshAll);
  const getCompletedRevenuePi = useMerchantStore((s) => s.getCompletedRevenuePi);

  const [draftProjectId, setDraftProjectId] = useState(projectId);
  const [editingScope, setEditingScope] = useState(false);

  useEffect(() => {
    hydrateProjectScope();
  }, [hydrateProjectScope]);

  useEffect(() => {
    setDraftProjectId(projectId);
  }, [projectId]);

  const completedRevenuePi = getCompletedRevenuePi();
  const lowStockCount = products.filter((p) => p.inventoryCount <= 5).length;

  const handleSaveScope = async () => {
    const trimmed = draftProjectId.trim();
    if (!trimmed) return;
    setEditingScope(false);
    await setProjectId(trimmed);
  };

  return (
    <View style={styles.container}>
      {/* Storefront Scope Bar */}
      <View style={styles.scopeBar}>
        {editingScope ? (
          <View style={styles.scopeEditRow}>
            <TextInput
              value={draftProjectId}
              onChangeText={setDraftProjectId}
              placeholder="Project ID"
              placeholderTextColor="#64748b"
              autoCapitalize="none"
              style={styles.scopeInput}
            />
            <Pressable style={styles.scopeSaveBtn} onPress={handleSaveScope}>
              <Text style={styles.scopeSaveText}>Switch</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={styles.scopeDisplayRow}
            onPress={() => setEditingScope(true)}
          >
            <Text style={styles.scopeLabel}>Storefront ID:</Text>
            <Text style={styles.scopeValue} numberOfLines={1}>
              {projectId}
            </Text>
            <Text style={styles.scopeChange}>Change</Text>
          </Pressable>
        )}
      </View>

      {/* KPI Cards */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>Settled Revenue</Text>
          <Text style={styles.kpiValue}>π {completedRevenuePi.toFixed(4)}</Text>
        </View>
        <Pressable
          style={styles.kpiCard}
          onPress={() => router.push("/inventory")}
        >
          <Text style={styles.kpiLabel}>Active SKUs</Text>
          <Text style={styles.kpiValue}>{products.length}</Text>
          {lowStockCount > 0 && (
            <Text style={styles.lowStockHint}>{lowStockCount} low stock</Text>
          )}
        </Pressable>
      </View>

      {/* Quick Action Bar */}
      <View style={styles.actionRow}>
        <Pressable
          style={styles.actionBtn}
          onPress={() => router.push("/inventory")}
        >
          <Text style={styles.actionBtnText}>Manage Stock</Text>
        </Pressable>
        <Pressable
          style={[styles.actionBtn, styles.actionBtnPrimary]}
          onPress={() => router.push("/studio")}
        >
          <Text style={styles.actionBtnText}>AI Storefront Prompt</Text>
        </Pressable>
      </View>

      {error && <Text style={styles.errorBanner}>{error}</Text>}

      <Text style={styles.sectionTitle}>Recent Pi Orders ({orders.length})</Text>

      {isLoading && orders.length === 0 ? (
        <ActivityIndicator color="#a855f7" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refreshAll}
              tintColor="#a855f7"
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No Pi orders recorded for this storefront yet.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.orderCard}
              onPress={() => router.push(`/orders/${item.id}`)}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.orderAmount}>
                  π {Number(item.amountPi).toFixed(4)}
                </Text>
                <Text style={styles.orderMeta} numberOfLines={1}>
                  {item.pioneerUsername || item.pioneerUid || "Pioneer"} •{" "}
                  {item.couponCode ? `${item.couponCode} (-${item.discountPct}%)` : "Standard"}
                </Text>
              </View>
              <Text
                style={[
                  styles.statusBadge,
                  item.status === "COMPLETED"
                    ? styles.statusDone
                    : item.status === "FAILED"
                      ? styles.statusFailed
                      : styles.statusPending,
                ]}
              >
                {item.status}
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#020617" },
  scopeBar: {
    marginBottom: 14,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  scopeDisplayRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  scopeLabel: { color: "#94a3b8", fontSize: 12 },
  scopeValue: { color: "#e2e8f0", fontSize: 12, fontFamily: "monospace", flex: 1 },
  scopeChange: { color: "#c084fc", fontSize: 12, fontWeight: "700" },
  scopeEditRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  scopeInput: {
    flex: 1,
    color: "#f8fafc",
    fontSize: 12,
    fontFamily: "monospace",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#334155",
  },
  scopeSaveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#7c3aed",
  },
  scopeSaveText: { color: "#ffffff", fontSize: 12, fontWeight: "700" },
  kpiRow: { flexDirection: "row", gap: 12, marginBottom: 14 },
  kpiCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
  },
  kpiLabel: { color: "#94a3b8", fontSize: 12 },
  kpiValue: { color: "#f8fafc", fontSize: 20, fontWeight: "700", marginTop: 4 },
  lowStockHint: { color: "#fbbf24", fontSize: 11, fontWeight: "600", marginTop: 4 },
  actionRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#1e293b",
    alignItems: "center",
  },
  actionBtnPrimary: { backgroundColor: "#7c3aed" },
  actionBtnText: { color: "#f8fafc", fontSize: 12, fontWeight: "700" },
  errorBanner: {
    color: "#fca5a5",
    backgroundColor: "#450a0a",
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    marginBottom: 12,
  },
  sectionTitle: { color: "#f8fafc", fontSize: 15, fontWeight: "700", marginBottom: 10 },
  orderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    marginBottom: 10,
  },
  orderAmount: { color: "#c084fc", fontSize: 16, fontWeight: "700" },
  orderMeta: { color: "#94a3b8", fontSize: 12, marginTop: 2 },
  statusBadge: {
    fontSize: 10,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: "hidden",
  },
  statusDone: { backgroundColor: "#064e3b", color: "#6ee7b7" },
  statusFailed: { backgroundColor: "#7f1d1d", color: "#fca5a5" },
  statusPending: { backgroundColor: "#312e81", color: "#c7d2fe" },
  emptyText: { color: "#64748b", textAlign: "center", marginTop: 32, fontSize: 13 },
});


import React, { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useMerchantStore } from "../store/useMerchantStore";

export function InventoryManagerScreen() {
  const products = useMerchantStore((s) => s.products);
  const isLoading = useMerchantStore((s) => s.isLoading);
  const error = useMerchantStore((s) => s.error);
  const refreshAll = useMerchantStore((s) => s.refreshAll);
  const adjustStock = useMerchantStore((s) => s.adjustStock);

  useEffect(() => {
    if (products.length === 0) {
      refreshAll();
    }
  }, [products.length, refreshAll]);

  return (
    <View style={styles.container}>
      {error && <Text style={styles.errorBanner}>{error}</Text>}

      {isLoading && products.length === 0 ? (
        <ActivityIndicator color="#a855f7" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={products}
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
              No SKUs configured for this PiNet storefront yet.
            </Text>
          }
          renderItem={({ item }) => {
            const isOut = item.inventoryCount === 0;
            const isLow = item.inventoryCount > 0 && item.inventoryCount <= 5;

            return (
              <View style={styles.card}>
                <View style={styles.infoCol}>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.price}>
                    π {Number(item.pricePi).toFixed(4)}
                  </Text>
                  <Text
                    style={[
                      styles.stockTag,
                      isOut
                        ? styles.stockOut
                        : isLow
                          ? styles.stockLow
                          : styles.stockHealthy,
                    ]}
                  >
                    {isOut
                      ? "Out of stock (0)"
                      : `${item.inventoryCount} available`}
                  </Text>
                </View>

                <View style={styles.stepperRow}>
                  <Pressable
                    style={[
                      styles.stepBtn,
                      item.inventoryCount === 0 && styles.stepBtnDisabled,
                    ]}
                    disabled={item.inventoryCount === 0}
                    onPress={() => adjustStock(item.id, -1)}
                  >
                    <Text style={styles.stepBtnText}>-1</Text>
                  </Pressable>

                  <Text style={styles.countText}>{item.inventoryCount}</Text>

                  <Pressable
                    style={[styles.stepBtn, styles.stepBtnPrimary]}
                    onPress={() => adjustStock(item.id, 1)}
                  >
                    <Text style={styles.stepBtnText}>+1</Text>
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#020617" },
  errorBanner: {
    color: "#fca5a5",
    backgroundColor: "#450a0a",
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    marginBottom: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    marginBottom: 10,
    gap: 12,
  },
  infoCol: { flex: 1, gap: 3 },
  title: { color: "#f8fafc", fontSize: 15, fontWeight: "700" },
  price: { color: "#c084fc", fontSize: 13, fontFamily: "monospace" },
  stockTag: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  stockHealthy: { color: "#6ee7b7" },
  stockLow: { color: "#fbbf24" },
  stockOut: { color: "#f87171" },
  stepperRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#1e293b",
  },
  stepBtnPrimary: { backgroundColor: "#7c3aed" },
  stepBtnDisabled: { opacity: 0.4 },
  stepBtnText: { color: "#f8fafc", fontSize: 12, fontWeight: "700" },
  countText: {
    color: "#f8fafc",
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "monospace",
    minWidth: 28,
    textAlign: "center",
  },
  emptyText: {
    color: "#64748b",
    textAlign: "center",
    marginTop: 32,
    fontSize: 13,
  },
});


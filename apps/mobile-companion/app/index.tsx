import React from "react";
import { Pressable, Text } from "react-native";
import { Stack, useRouter } from "expo-router";
import { MerchantDashboardScreen } from "../src/screens";
import { useMerchantStore } from "../src/store/useMerchantStore";

export default function IndexRoute() {
  const router = useRouter();
  const productCount = useMerchantStore((s) => s.products.length);

  return (
    <>
      <Stack.Screen
        options={{
          title: "PiNet Merchant Studio",
          headerRight: () => (
            <Pressable
              onPress={() => router.push("/inventory")}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
                backgroundColor: "#1e293b",
              }}
            >
              <Text style={{ color: "#c084fc", fontSize: 12, fontWeight: "700" }}>
                Stock ({productCount})
              </Text>
            </Pressable>
          ),
        }}
      />
      <MerchantDashboardScreen />
    </>
  );
}


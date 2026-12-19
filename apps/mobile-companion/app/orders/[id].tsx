import React from "react";
import { Stack, useLocalSearchParams } from "expo-router";
import { OrderDetailScreen } from "../../src/screens";

export default function OrderDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = Array.isArray(id) ? id[0] : id || "";

  return (
    <>
      <Stack.Screen
        options={{
          title: orderId ? `Order #${orderId.slice(-6).toUpperCase()}` : "Order Details",
        }}
      />
      <OrderDetailScreen orderId={orderId} />
    </>
  );
}


import React from "react";
import { Stack } from "expo-router";
import { InventoryManagerScreen } from "../src/screens";

export default function InventoryRoute() {
  return (
    <>
      <Stack.Screen options={{ title: "SKU Inventory" }} />
      <InventoryManagerScreen />
    </>
  );
}


import React from "react";
import { Stack } from "expo-router";
import { QuickAiStudioScreen } from "../src/screens";

export default function StudioRoute() {
  return (
    <>
      <Stack.Screen options={{ title: "AI Storefront Studio" }} />
      <QuickAiStudioScreen />
    </>
  );
}


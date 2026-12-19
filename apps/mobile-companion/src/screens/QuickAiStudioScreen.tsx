import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { triggerMobileAiLayout } from "../lib/apiClient";
import { useMerchantStore } from "../store/useMerchantStore";

export function QuickAiStudioScreen() {
  const projectId = useMerchantStore((s) => s.projectId);
  const [prompt, setPrompt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<Array<Record<string, any>>>([]);

  const handleGenerate = async () => {
    if (!prompt.trim() || submitting) return;
    setSubmitting(true);
    setStatus("Generating AI storefront sections...");
    try {
      const res = await triggerMobileAiLayout(projectId, prompt.trim());
      const nextBlocks = Array.isArray(res.blocks)
        ? (res.blocks as Array<Record<string, any>>)
        : [];
      setBlocks(nextBlocks);
      setStatus(`Updated storefront with ${nextBlocks.length} sections.`);
    } catch (err: any) {
      setStatus(err?.message || "Could not reach AI layout service.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Storefront Prompt ({projectId})</Text>
      <TextInput
        value={prompt}
        onChangeText={setPrompt}
        placeholder="e.g., Launch a summer digital collectibles drop with a 15% Pi Ad reward banner..."
        placeholderTextColor="#64748b"
        multiline
        numberOfLines={4}
        style={styles.textArea}
      />

      <Pressable
        style={[styles.generateBtn, submitting && { opacity: 0.6 }]}
        disabled={submitting}
        onPress={handleGenerate}
      >
        {submitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.generateBtnText}>Regenerate Storefront via AI</Text>
        )}
      </Pressable>

      {status && <Text style={styles.statusText}>{status}</Text>}

      {blocks.map((block, idx) => (
        <View key={block.id || idx} style={styles.blockCard}>
          <Text style={styles.blockType}>
            {idx + 1}. {String(block.type || "section").toUpperCase()}
          </Text>
          <Text style={styles.blockSummary}>
            {block.props?.headline ||
              block.props?.heading ||
              JSON.stringify(block.props || {})}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#020617" },
  content: { padding: 16, gap: 12 },
  label: { color: "#e2e8f0", fontSize: 13, fontWeight: "700" },
  textArea: {
    minHeight: 104,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    color: "#f8fafc",
    fontSize: 13,
    textAlignVertical: "top",
  },
  generateBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#7c3aed",
    alignItems: "center",
  },
  generateBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  statusText: { color: "#94a3b8", fontSize: 12 },
  blockCard: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    gap: 4,
  },
  blockType: { color: "#c084fc", fontSize: 11, fontWeight: "700", fontFamily: "monospace" },
  blockSummary: { color: "#cbd5e1", fontSize: 12 },
});


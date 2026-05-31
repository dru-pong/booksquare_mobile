import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../constants/theme";

interface Props {
  isSyncing: boolean;
  lastSyncAt: number | null;
  onSync: () => void;
}

export default function SyncStatusBar({ isSyncing, lastSyncAt, onSync }: Props) {
  const lastSyncLabel = lastSyncAt
    ? `Last sync: ${new Date(lastSyncAt * 1000).toLocaleTimeString()}`
    : "Never synced";

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Ionicons name="sync-outline" size={14} color={Colors.textTertiary} />
        <Text style={styles.text}>{lastSyncLabel}</Text>
      </View>
      <TouchableOpacity style={styles.syncBtn} onPress={onSync} disabled={isSyncing}>
        {isSyncing ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : (
          <Text style={styles.syncText}>Sync now</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm,
    backgroundColor: Colors.surfaceSecondary,
    borderBottomWidth: 0.5, borderBottomColor: Colors.border,
  },
  info: { flexDirection: "row", alignItems: "center", gap: Spacing.xs },
  text: { fontSize: FontSize.xs, color: Colors.textTertiary },
  syncBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: 4,
    borderRadius: BorderRadius.sm, borderWidth: 0.5, borderColor: Colors.primary,
  },
  syncText: { fontSize: FontSize.xs, fontWeight: "500", color: Colors.primary },
});

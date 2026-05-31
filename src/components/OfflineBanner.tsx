import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing } from "../constants/theme";

export default function OfflineBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View style={styles.banner}>
      <Ionicons name="cloud-offline-outline" size={16} color="#7A5F00" />
      <Text style={styles.text}>You're offline — changes will sync when you reconnect</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row", alignItems: "center", gap: Spacing.sm,
    backgroundColor: "#FFF3CD",
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
  },
  text: { fontSize: FontSize.xs, color: "#7A5F00", flex: 1 },
});

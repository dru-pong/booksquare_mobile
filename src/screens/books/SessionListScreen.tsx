import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { booksAPI } from "../../api";
import { formatDate } from "../../utils";
import { EmptyState } from "../../components";
import type { PricingSession } from "../../types";

export default function SessionListScreen({ navigation }: any) {
  const [sessions, setSessions] = useState<PricingSession[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await booksAPI.sessions.list();
      setSessions(data.results || data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const u = navigation.addListener("focus", load); return u; }, [navigation, load]);

  const renderItem = ({ item }: { item: PricingSession }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate("SessionDetail", { sessionId: item.id })}
    >
      <View style={styles.iconWrap}>
        <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.sub}>{formatDate(item.start_date)} → {formatDate(item.end_date)}</Text>
      </View>
      <View style={styles.countBadge}>
        <Text style={styles.countText}>{item.book_count}</Text>
        <Text style={styles.countLabel}>books</Text>
      </View>
      {item.is_active && (
        <View style={styles.activeDot} />
      )}
      <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={sessions}
        keyExtractor={(s) => String(s.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
        ListEmptyComponent={!loading ? <EmptyState icon="calendar-outline" title="No pricing sessions" subtitle="Tap + to create one" /> : null}
        contentContainerStyle={sessions.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("SessionForm")}>
        <Ionicons name="add" size={28} color={Colors.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  row: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  iconWrap: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: Colors.primary + "12", justifyContent: "center", alignItems: "center",
    marginRight: Spacing.md,
  },
  info: { flex: 1 },
  name: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  sub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  countBadge: { alignItems: "center", marginRight: Spacing.sm },
  countText: { fontSize: FontSize.md, fontWeight: "700", color: Colors.primary },
  countLabel: { fontSize: 10, color: Colors.textTertiary },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success, marginRight: Spacing.sm },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

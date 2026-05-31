import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { cashbookAPI } from "../../api";
import { formatCurrency, formatDate } from "../../utils";
import { EmptyState } from "../../components";
import type { CashBookEntry } from "../../types";

export default function CashbookListScreen({ navigation }: any) {
  const [entries, setEntries] = useState<CashBookEntry[]>([]);
  const [filter, setFilter] = useState<"all" | "owed" | "settled">("owed");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter === "owed") params.is_settled = "false";
      if (filter === "settled") params.is_settled = "true";
      const { data } = await cashbookAPI.list(params);
      setEntries(data.results || data);
    } catch {}
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const u = navigation.addListener("focus", load); return u; }, [navigation, load]);

  const handleSettle = (entry: CashBookEntry) => {
    Alert.alert(
      "Settle debt",
      `Mark ${entry.debtor_name}'s debt of ${formatCurrency(entry.amount)} as settled?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Settle",
          onPress: async () => {
            try {
              await cashbookAPI.settle(entry.id);
              load();
            } catch {
              Alert.alert("Error", "Could not settle.");
            }
          },
        },
      ]
    );
  };

  const totalOwed = entries.filter((e) => !e.is_settled).reduce((s, e) => s + parseFloat(e.amount), 0);

  const renderItem = ({ item }: { item: CashBookEntry }) => (
    <View style={styles.row}>
      <TouchableOpacity style={styles.rowContent} onPress={() => {}}>
        <View style={[styles.avatar, item.is_settled && styles.avatarSettled]}>
          <Text style={[styles.avatarText, item.is_settled && styles.avatarTextSettled]}>
            {item.debtor_name[0]?.toUpperCase()}
          </Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, item.is_settled && styles.nameSettled]}>{item.debtor_name}</Text>
          <Text style={styles.sub}>
            {formatDate(item.date_recorded)}
            {item.description ? ` · ${item.description}` : ""}
          </Text>
        </View>
        <View style={styles.rightCol}>
          <Text style={[styles.amount, item.is_settled ? styles.amountSettled : styles.amountOwed]}>
            {formatCurrency(item.amount)}
          </Text>
          {item.is_settled ? (
            <View style={styles.settledBadge}>
              <Text style={styles.settledText}>Settled</Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
      {!item.is_settled && (
        <TouchableOpacity style={styles.settleBtn} onPress={() => handleSettle(item)}>
          <Ionicons name="checkmark-circle-outline" size={24} color={Colors.success} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Summary + filters */}
      <View style={styles.header}>
        {filter === "owed" && totalOwed > 0 && (
          <View style={styles.totalBar}>
            <Text style={styles.totalLabel}>Total owed</Text>
            <Text style={styles.totalValue}>{formatCurrency(totalOwed)}</Text>
          </View>
        )}
        <View style={styles.filterRow}>
          {(["owed", "settled", "all"] as const).map((f) => (
            <TouchableOpacity key={f} style={[styles.filterPill, filter === f && styles.filterActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === "owed" ? "Owed" : f === "settled" ? "Settled" : "All"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(e) => String(e.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
        ListEmptyComponent={!loading ? <EmptyState icon="wallet-outline" title={filter === "owed" ? "No outstanding debts" : "No entries"} subtitle="Tap + to record a debt" /> : null}
        contentContainerStyle={entries.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("CashbookForm")}>
        <Ionicons name="add" size={28} color={Colors.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
  totalBar: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: Colors.danger + "10", borderRadius: BorderRadius.md,
    padding: Spacing.lg, marginBottom: Spacing.md,
  },
  totalLabel: { fontSize: FontSize.sm, color: Colors.danger },
  totalValue: { fontSize: FontSize.lg, fontWeight: "700", color: Colors.danger },
  filterRow: { flexDirection: "row", gap: Spacing.sm, marginBottom: Spacing.md },
  filterPill: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceSecondary,
    borderWidth: 0.5, borderColor: Colors.border,
  },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.xs, fontWeight: "500", color: Colors.textSecondary },
  filterTextActive: { color: Colors.textOnPrimary },
  row: {
    flexDirection: "row", alignItems: "center",
    paddingRight: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  rowContent: {
    flex: 1, flexDirection: "row", alignItems: "center",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.danger + "15", justifyContent: "center", alignItems: "center",
    marginRight: Spacing.md,
  },
  avatarSettled: { backgroundColor: Colors.success + "15" },
  avatarText: { fontSize: FontSize.md, fontWeight: "600", color: Colors.danger },
  avatarTextSettled: { color: Colors.success },
  info: { flex: 1 },
  name: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  nameSettled: { textDecorationLine: "line-through", color: Colors.textTertiary },
  sub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  rightCol: { alignItems: "flex-end" },
  amount: { fontSize: FontSize.sm, fontWeight: "600" },
  amountOwed: { color: Colors.danger },
  amountSettled: { color: Colors.success, textDecorationLine: "line-through" },
  settledBadge: {
    backgroundColor: Colors.success + "20", paddingHorizontal: 6, paddingVertical: 1,
    borderRadius: BorderRadius.sm, marginTop: 2,
  },
  settledText: { fontSize: 10, fontWeight: "600", color: Colors.success },
  settleBtn: { padding: Spacing.sm },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

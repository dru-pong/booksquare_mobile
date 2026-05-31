import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { customersAPI } from "../../api";
import { formatCurrency } from "../../utils";
import { SearchBar, EmptyState } from "../../components";
import type { Customer } from "../../types";

export default function CustomerListScreen({ navigation }: any) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      const { data } = await customersAPI.list(params);
      setCustomers(data.results || data);
    } catch {}
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const renderItem = ({ item }: { item: Customer }) => {
    const outstanding = parseFloat(item.total_outstanding);
    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate("CustomerDetail", { customerId: item.id })}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name[0]?.toUpperCase()}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.sub}>
            {item.phone || "No phone"} · {item.invoice_count} invoice{item.invoice_count !== 1 ? "s" : ""}
          </Text>
        </View>
        {outstanding > 0 && (
          <Text style={styles.owing}>{formatCurrency(outstanding)}</Text>
        )}
        <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search customers..." />
      </View>
      <FlatList
        data={customers}
        keyExtractor={(c) => String(c.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
        ListEmptyComponent={!loading ? <EmptyState icon="people-outline" title="No customers yet" subtitle="Tap + to add your first customer" /> : null}
        contentContainerStyle={customers.length === 0 ? { flex: 1 } : undefined}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CustomerForm", {})}
      >
        <Ionicons name="add" size={28} color={Colors.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
  row: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primary + "15",
    justifyContent: "center", alignItems: "center", marginRight: Spacing.md,
  },
  avatarText: { fontSize: FontSize.md, fontWeight: "600", color: Colors.primary },
  info: { flex: 1 },
  name: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  sub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  owing: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.danger, marginRight: Spacing.sm },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

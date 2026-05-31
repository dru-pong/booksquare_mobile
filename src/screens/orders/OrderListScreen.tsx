import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { ordersAPI } from "../../api";
import { formatDateShort } from "../../utils";
import { SearchBar, StatusBadge, EmptyState } from "../../components";
import type { Order } from "../../types";

const FILTERS = ["all", "pending", "partial", "fulfilled", "cancelled"] as const;

export default function OrderListScreen({ navigation }: any) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== "all") params.status = filter;
      if (search.trim()) params.search = search.trim();
      const { data } = await ordersAPI.list(params);
      setOrders(data.results || data);
    } catch {}
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const renderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate("OrderDetail", { orderId: item.id })}
    >
      <View style={styles.rowLeft}>
        <Text style={styles.ordNum}>{item.order_number}</Text>
        <Text style={styles.ordCustomer}>{item.customer_name}</Text>
        <Text style={styles.ordDate}>{formatDateShort(item.order_date)}</Text>
      </View>
      <View style={styles.rowRight}>
        {item.delivery_count > 0 && (
          <Text style={styles.delCount}>
            {item.delivery_count} {item.delivery_count === 1 ? "delivery" : "deliveries"}
          </Text>
        )}
        <StatusBadge status={item.status} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search orders..." />
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(f) => f}
          showsHorizontalScrollIndicator={false}
          style={styles.filterList}
          renderItem={({ item: f }) => (
            <TouchableOpacity
              style={[styles.filterPill, filter === f && styles.filterActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => String(o.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
        ListEmptyComponent={!loading ? <EmptyState icon="cart-outline" title="No orders" subtitle="Tap + to create one" /> : null}
        contentContainerStyle={orders.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("CreateOrder")}>
        <Ionicons name="add" size={28} color={Colors.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
  filterList: { marginBottom: Spacing.md },
  filterPill: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceSecondary,
    marginRight: Spacing.sm, borderWidth: 0.5, borderColor: Colors.border,
  },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.xs, fontWeight: "500", color: Colors.textSecondary },
  filterTextActive: { color: Colors.textOnPrimary },
  row: {
    flexDirection: "row", justifyContent: "space-between",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  rowLeft: { flex: 1 },
  ordNum: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text },
  ordCustomer: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  ordDate: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  rowRight: { alignItems: "flex-end", gap: 4 },
  delCount: { fontSize: FontSize.xs, color: Colors.textTertiary },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

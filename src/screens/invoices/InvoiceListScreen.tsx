import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { invoicesAPI } from "../../api";
import { formatCurrency, formatDateShort } from "../../utils";
import { SearchBar, StatusBadge, EmptyState } from "../../components";
import type { Invoice } from "../../types";

const FILTERS = ["all", "unpaid", "partial", "paid", "cancelled"] as const;

export default function InvoiceListScreen({ navigation }: any) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== "all") params.status = filter;
      if (search.trim()) params.search = search.trim();
      const { data } = await invoicesAPI.list(params);
      setInvoices(data.results || data);
    } catch {}
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const renderItem = ({ item }: { item: Invoice }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate("InvoiceDetail", { invoiceId: item.id })}
    >
      <View style={styles.rowLeft}>
        <Text style={styles.invNum}>{item.invoice_number}</Text>
        <Text style={styles.invCustomer}>{item.customer_name}</Text>
        <Text style={styles.invDate}>{formatDateShort(item.issue_date)}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.invAmount}>{formatCurrency(item.total_amount)}</Text>
        {parseFloat(item.balance_due) > 0 && (
          <Text style={styles.invBalance}>Due: {formatCurrency(item.balance_due)}</Text>
        )}
        <StatusBadge status={item.status} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search invoices..." />
        {/* Filter pills */}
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
        data={invoices}
        keyExtractor={(inv) => String(inv.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
        ListEmptyComponent={!loading ? <EmptyState icon="document-text-outline" title="No invoices" subtitle="Tap + to create one" /> : null}
        contentContainerStyle={invoices.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("CreateInvoice")}>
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
  rowLeft: {},
  invNum: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  invCustomer: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  invDate: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  rowRight: { alignItems: "flex-end", gap: 4 },
  invAmount: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  invBalance: { fontSize: FontSize.xs, color: Colors.danger },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { printerAPI } from "../../api";
import { formatCurrency } from "../../utils";
import { SearchBar, EmptyState } from "../../components";
import type { Printer } from "../../types";

export default function PrinterListScreen({ navigation }: any) {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      const { data } = await printerAPI.printers.list(params);
      setPrinters(data.results || data);
    } catch {}
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const renderItem = ({ item }: { item: Printer }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate("PrinterDetail", { printerId: item.id })}
    >
      <View style={styles.avatar}>
        <Ionicons name="print-outline" size={20} color={Colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.sub}>
          {item.phone || "No phone"}
          {item.job_count ? ` · ${item.job_count} ${item.job_count === 1 ? "job" : "jobs"}` : ""}
        </Text>
      </View>
      <View style={styles.rightCol}>
        {item.net_position !== undefined && (
          <>
            <Text style={styles.netLabel}>Net owed</Text>
            <Text style={[styles.netValue, parseFloat(item.net_position) > 0 ? styles.netOwed : styles.netClear]}>
              {formatCurrency(item.net_position)}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search printers..." />
      </View>

      <FlatList
        data={printers}
        keyExtractor={(p) => String(p.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
        ListEmptyComponent={!loading ? <EmptyState icon="print-outline" title="No printers" subtitle="Tap + to add one" /> : null}
        contentContainerStyle={printers.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("PrinterForm")}>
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
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary + "15", justifyContent: "center", alignItems: "center", marginRight: Spacing.md },
  info: { flex: 1 },
  name: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  sub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  rightCol: { alignItems: "flex-end" },
  netLabel: { fontSize: 10, color: Colors.textTertiary },
  netValue: { fontSize: FontSize.sm, fontWeight: "700", marginTop: 1 },
  netOwed: { color: Colors.warning },
  netClear: { color: Colors.success },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

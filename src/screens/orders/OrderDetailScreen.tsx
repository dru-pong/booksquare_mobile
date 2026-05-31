import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { ordersAPI } from "../../api";
import { formatCurrency, formatDate } from "../../utils";
import { StatusBadge } from "../../components";
import type { Order } from "../../types";

export default function OrderDetailScreen({ route, navigation }: any) {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await ordersAPI.get(orderId);
      setOrder(data);
    } catch {}
    setLoading(false);
  }, [orderId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const handleCancel = () => {
    if (!order) return;
    Alert.alert("Cancel order", `Cancel ${order.order_number}? This can't be undone.`, [
      { text: "Keep", style: "cancel" },
      {
        text: "Cancel order",
        style: "destructive",
        onPress: async () => {
          try {
            await ordersAPI.cancel(order.id);
            load();
          } catch {
            Alert.alert("Error", "Could not cancel order.");
          }
        },
      },
    ]);
  };

  if (loading && !order) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Order not found.</Text>
      </View>
    );
  }

  const lineItems = order.line_items || [];
  const deliveries = order.deliveries || [];
  const totalOrdered = lineItems.reduce((s, li) => s + li.quantity_ordered, 0);
  const totalDelivered = lineItems.reduce((s, li) => s + li.quantity_delivered, 0);
  const totalRemaining = totalOrdered - totalDelivered;
  const orderValue = lineItems.reduce((s, li) => s + parseFloat(li.unit_price) * li.quantity_ordered, 0);
  const isOpen = order.status === "pending" || order.status === "partial";

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: isOpen ? 90 : Spacing.xxl }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
      >
        {/* Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <Text style={styles.orderNumber}>{order.order_number}</Text>
            <StatusBadge status={order.status} />
          </View>
          <Text style={styles.customer}>{order.customer_detail?.name || order.customer_name}</Text>
          <Text style={styles.date}>Ordered {formatDate(order.order_date)}</Text>
          {order.notes ? <Text style={styles.notes}>{order.notes}</Text> : null}
        </View>

        {/* Progress summary */}
        <View style={styles.summaryRow}>
          <Summary label="Ordered" value={String(totalOrdered)} />
          <Summary label="Delivered" value={String(totalDelivered)} color={Colors.success} />
          <Summary label="Remaining" value={String(totalRemaining)} color={totalRemaining > 0 ? Colors.warning : Colors.textTertiary} />
        </View>

        {/* Line items */}
        <Text style={styles.sectionTitle}>Items</Text>
        <View style={styles.card}>
          {lineItems.map((li, idx) => {
            const done = li.quantity_remaining <= 0;
            const pct = li.quantity_ordered > 0 ? li.quantity_delivered / li.quantity_ordered : 0;
            return (
              <View key={li.id} style={[styles.itemRow, idx > 0 && styles.itemRowBorder]}>
                <View style={styles.itemTop}>
                  <Ionicons
                    name={done ? "checkmark-circle" : "ellipse-outline"}
                    size={18}
                    color={done ? Colors.success : Colors.warning}
                  />
                  <Text style={styles.itemTitle} numberOfLines={2}>{li.book_title}</Text>
                  <Text style={styles.itemPrice}>{formatCurrency(li.unit_price)}</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${Math.min(pct * 100, 100)}%`, backgroundColor: done ? Colors.success : Colors.warning }]} />
                </View>
                <Text style={styles.itemMeta}>
                  {li.quantity_delivered}/{li.quantity_ordered} delivered
                  {li.quantity_remaining > 0 ? ` · ${li.quantity_remaining} remaining` : " · complete"}
                </Text>
              </View>
            );
          })}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Order value</Text>
            <Text style={styles.totalValue}>{formatCurrency(orderValue)}</Text>
          </View>
        </View>

        {/* Deliveries */}
        <Text style={styles.sectionTitle}>Deliveries ({deliveries.length})</Text>
        <View style={styles.card}>
          {deliveries.length === 0 ? (
            <Text style={styles.muted}>No deliveries recorded yet.</Text>
          ) : (
            deliveries.map((d, idx) => (
              <View key={d.id} style={[styles.delRow, idx > 0 && styles.itemRowBorder]}>
                <View style={styles.delIcon}>
                  <Ionicons name="cube-outline" size={18} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.delNum}>{d.delivery_number}</Text>
                  <Text style={styles.delMeta}>
                    {formatDate(d.delivery_date)}
                    {d.line_items ? ` · ${d.line_items.reduce((s, l) => s + l.quantity_delivered, 0)} items` : ""}
                  </Text>
                </View>
                {d.invoice_number ? (
                  <View style={styles.invTag}>
                    <Text style={styles.invTagText}>{d.invoice_number}</Text>
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>

        {isOpen && (
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
            <Ionicons name="close-circle-outline" size={18} color={Colors.danger} />
            <Text style={styles.cancelText}>Cancel order</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {isOpen && (
        <TouchableOpacity
          style={styles.deliverBtn}
          onPress={() => navigation.navigate("RecordDelivery", { orderId: order.id })}
        >
          <Ionicons name="cube" size={20} color={Colors.textOnPrimary} />
          <Text style={styles.deliverText}>Record delivery</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function Summary({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={[styles.summaryValue, color ? { color } : {}]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background },
  muted: { fontSize: FontSize.sm, color: Colors.textTertiary, padding: Spacing.lg },
  headerCard: { padding: Spacing.xl, backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderNumber: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  customer: { fontSize: FontSize.md, color: Colors.text, marginTop: Spacing.sm },
  date: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  notes: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm, fontStyle: "italic" },
  summaryRow: { flexDirection: "row", gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
  summaryCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, alignItems: "center",
  },
  summaryValue: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  summaryLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.textSecondary, marginTop: Spacing.xl, marginBottom: Spacing.sm, marginHorizontal: Spacing.xl },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, marginHorizontal: Spacing.xl, paddingHorizontal: Spacing.lg },
  itemRow: { paddingVertical: Spacing.lg },
  itemRowBorder: { borderTopWidth: 0.5, borderTopColor: Colors.borderLight },
  itemTop: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  itemTitle: { flex: 1, fontSize: FontSize.md, color: Colors.text, fontWeight: "500" },
  itemPrice: { fontSize: FontSize.sm, color: Colors.textSecondary },
  progressTrack: { height: 5, borderRadius: 3, backgroundColor: Colors.surfaceSecondary, marginTop: Spacing.sm, overflow: "hidden" },
  progressFill: { height: 5, borderRadius: 3 },
  itemMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 4 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: Spacing.lg, borderTopWidth: 0.5, borderTopColor: Colors.border },
  totalLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  totalValue: { fontSize: FontSize.md, fontWeight: "700", color: Colors.text },
  delRow: { flexDirection: "row", alignItems: "center", gap: Spacing.md, paddingVertical: Spacing.lg },
  delIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primary + "15", justifyContent: "center", alignItems: "center" },
  delNum: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  delMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  invTag: { backgroundColor: Colors.info + "15", paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  invTagText: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.info },
  cancelBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: Spacing.sm, marginTop: Spacing.xl, paddingVertical: Spacing.lg },
  cancelText: { fontSize: FontSize.sm, color: Colors.danger, fontWeight: "500" },
  deliverBtn: {
    position: "absolute", left: 20, right: 20, bottom: 20, height: 52,
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    flexDirection: "row", justifyContent: "center", alignItems: "center", gap: Spacing.sm,
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
  deliverText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

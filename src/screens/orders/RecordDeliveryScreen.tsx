import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Switch } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { ordersAPI } from "../../api";
import type { Order, OrderLineItem } from "../../types";

export default function RecordDeliveryScreen({ route, navigation }: any) {
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [qtys, setQtys] = useState<Record<number, string>>({});
  const [generateInvoice, setGenerateInvoice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await ordersAPI.get(orderId);
      setOrder(data);
    } catch {}
    setLoadingData(false);
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  const lineItems = (order?.line_items || []).filter((li) => li.quantity_remaining > 0);

  const setQty = (li: OrderLineItem, value: string) => {
    const clean = value.replace(/[^0-9]/g, "");
    const n = parseInt(clean, 10);
    if (clean !== "" && n > li.quantity_remaining) {
      setQtys({ ...qtys, [li.id]: String(li.quantity_remaining) });
    } else {
      setQtys({ ...qtys, [li.id]: clean });
    }
  };

  const fillRemaining = (li: OrderLineItem) =>
    setQtys({ ...qtys, [li.id]: String(li.quantity_remaining) });

  const handleSave = async () => {
    const items = lineItems
      .map((li) => ({ order_line_item_id: li.id, quantity_delivered: parseInt(qtys[li.id] || "0", 10) }))
      .filter((i) => i.quantity_delivered > 0);

    if (items.length === 0) {
      return Alert.alert("Nothing to deliver", "Enter a quantity for at least one item.");
    }

    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await ordersAPI.deliver(orderId, {
        delivery_date: today,
        generate_invoice: generateInvoice,
        line_items: items,
      });
      navigation.goBack();
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.response?.data?.[0] || "Could not record delivery.";
      Alert.alert("Error", String(msg));
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (!order || lineItems.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Nothing left to deliver on this order.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Record delivery</Text>
      <Text style={styles.subtitle}>{order.order_number} · enter what you're delivering now</Text>

      {lineItems.map((li) => (
        <View key={li.id} style={styles.itemCard}>
          <Text style={styles.itemTitle} numberOfLines={2}>{li.book_title}</Text>
          <Text style={styles.itemMeta}>{li.quantity_remaining} remaining of {li.quantity_ordered}</Text>
          <View style={styles.qtyRow}>
            <TextInput
              style={styles.qtyInput}
              value={qtys[li.id] || ""}
              onChangeText={(t) => setQty(li, t)}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={Colors.textTertiary}
            />
            <TouchableOpacity style={styles.allBtn} onPress={() => fillRemaining(li)}>
              <Text style={styles.allBtnText}>All ({li.quantity_remaining})</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <View style={styles.invoiceRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.invoiceLabel}>Generate invoice</Text>
          <Text style={styles.invoiceHint}>Create an invoice from these delivered items</Text>
        </View>
        <Switch
          value={generateInvoice}
          onValueChange={setGenerateInvoice}
          trackColor={{ false: Colors.border, true: Colors.primary }}
          thumbColor={Colors.surface}
        />
      </View>

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Record delivery</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background, padding: Spacing.xl },
  muted: { fontSize: FontSize.sm, color: Colors.textTertiary, textAlign: "center" },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xl },
  itemCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, marginBottom: Spacing.md },
  itemTitle: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  itemMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: Spacing.md, marginTop: Spacing.md },
  qtyInput: { width: 80, height: 44, borderRadius: BorderRadius.sm, borderWidth: 0.5, borderColor: Colors.border, textAlign: "center", fontSize: FontSize.lg, fontWeight: "600", color: Colors.text, backgroundColor: Colors.background },
  allBtn: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.primary + "10" },
  allBtnText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: "500" },
  invoiceRow: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, marginTop: Spacing.sm },
  invoiceLabel: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  invoiceHint: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.xl },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

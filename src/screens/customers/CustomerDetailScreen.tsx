import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { customersAPI, invoicesAPI } from "../../api";
import { formatCurrency, formatDate } from "../../utils";
import { StatusBadge } from "../../components";
import type { Customer, Invoice } from "../../types";

export default function CustomerDetailScreen({ route, navigation }: any) {
  const { customerId } = route.params;
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    (async () => {
      const [cRes, iRes] = await Promise.all([
        customersAPI.get(customerId),
        invoicesAPI.list({ customer: String(customerId) }),
      ]);
      setCustomer(cRes.data);
      setInvoices(iRes.data.results || iRes.data);
    })();
  }, [customerId]);

  if (!customer) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{customer.name[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{customer.name}</Text>
        {customer.phone ? <Text style={styles.sub}>{customer.phone}</Text> : null}
        {customer.email ? <Text style={styles.sub}>{customer.email}</Text> : null}
        <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate("CustomerForm", { customer })}>
          <Ionicons name="create-outline" size={16} color={Colors.primary} />
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{formatCurrency(customer.total_outstanding)}</Text>
          <Text style={styles.summaryLabel}>Outstanding</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{customer.invoice_count}</Text>
          <Text style={styles.summaryLabel}>Invoices</Text>
        </View>
      </View>

      {/* Invoice list */}
      <Text style={styles.sectionTitle}>Invoices</Text>
      {invoices.length === 0 ? (
        <Text style={styles.emptyText}>No invoices for this customer</Text>
      ) : (
        invoices.map((inv) => (
          <TouchableOpacity
            key={inv.id}
            style={styles.invoiceRow}
            onPress={() => navigation.navigate("InvoiceDetail", { invoiceId: inv.id })}
          >
            <View style={styles.invoiceInfo}>
              <Text style={styles.invoiceNum}>{inv.invoice_number}</Text>
              <Text style={styles.invoiceSub}>{formatDate(inv.issue_date)}</Text>
            </View>
            <View style={styles.invoiceRight}>
              <Text style={styles.invoiceAmount}>{formatCurrency(inv.total_amount)}</Text>
              <StatusBadge status={inv.status} />
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  headerCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.xl, alignItems: "center", marginBottom: Spacing.lg,
  },
  avatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.primary, justifyContent: "center", alignItems: "center", marginBottom: Spacing.md,
  },
  avatarText: { fontSize: FontSize.xxl, fontWeight: "700", color: Colors.textOnPrimary },
  name: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text },
  sub: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  editBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: Spacing.md },
  editText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: "500" },
  summaryRow: { flexDirection: "row", gap: Spacing.md, marginBottom: Spacing.xl },
  summaryItem: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, alignItems: "center",
  },
  summaryValue: { fontSize: FontSize.lg, fontWeight: "700", color: Colors.text },
  summaryLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text, marginBottom: Spacing.md },
  emptyText: { fontSize: FontSize.sm, color: Colors.textTertiary, textAlign: "center", paddingVertical: Spacing.xl },
  invoiceRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.lg, marginBottom: Spacing.sm,
  },
  invoiceInfo: {},
  invoiceNum: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  invoiceSub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  invoiceRight: { alignItems: "flex-end", gap: 4 },
  invoiceAmount: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
});

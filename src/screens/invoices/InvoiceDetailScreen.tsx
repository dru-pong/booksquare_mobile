import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { PAYMENT_METHOD_LABELS } from "../../constants";
import { invoicesAPI } from "../../api";
import { formatCurrency, formatDate, shareInvoicePdf } from "../../utils";
import { StatusBadge } from "../../components";
import type { Invoice, Payment } from "../../types";

export default function InvoiceDetailScreen({ route, navigation }: any) {
  const { invoiceId } = route.params;
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [sharing, setSharing] = useState(false);

  const load = async () => {
    const [invRes, payRes] = await Promise.all([
      invoicesAPI.get(invoiceId),
      invoicesAPI.getPayments(invoiceId),
    ]);
    setInvoice(invRes.data);
    setPayments(payRes.data);
  };

  useEffect(() => { load(); }, [invoiceId]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation]);

  const handleShare = async () => {
    if (!invoice) return;
    setSharing(true);
    try {
      await shareInvoicePdf(invoice.id, invoice.invoice_number);
    } catch {
      Alert.alert("Error", "Could not generate PDF.");
    }
    setSharing(false);
  };

  if (!invoice) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.invNumber}>{invoice.invoice_number}</Text>
          <StatusBadge status={invoice.status} />
        </View>
        <Text style={styles.customerName}>{invoice.customer_detail?.name || "Customer"}</Text>
        <Text style={styles.date}>{formatDate(invoice.issue_date)}</Text>
      </View>

      {/* Totals */}
      <View style={styles.totalsCard}>
        <TotalRow label="Subtotal" value={formatCurrency(invoice.subtotal || invoice.total_amount)} />
        {parseFloat(invoice.discount_percent || "0") > 0 && (
          <>
            <TotalRow label={`Discount (${invoice.discount_percent}%)`} value={`-${formatCurrency(invoice.discount_amount || "0")}`} color={Colors.success} />
          </>
        )}
        <TotalRow label="Total" value={formatCurrency(invoice.total_amount)} bold />
        <TotalRow label="Paid" value={formatCurrency(invoice.amount_paid)} color={Colors.success} />
        <TotalRow label="Balance due" value={formatCurrency(invoice.balance_due)} color={parseFloat(invoice.balance_due) > 0 ? Colors.danger : Colors.success} bold />
      </View>

      {/* Line items */}
      <Text style={styles.sectionTitle}>Items</Text>
      <View style={styles.card}>
        {(invoice.line_items || []).map((item, i) => (
          <View key={i} style={[styles.lineRow, i < (invoice.line_items?.length || 0) - 1 && styles.lineBorder]}>
            <View style={styles.lineInfo}>
              <Text style={styles.lineTitle}>{item.book_title}</Text>
              <Text style={styles.lineSub}>{item.quantity} × {formatCurrency(item.unit_price)}</Text>
            </View>
            <Text style={styles.lineTotal}>{formatCurrency(item.line_total)}</Text>
          </View>
        ))}
      </View>

      {/* Payment trail */}
      <Text style={styles.sectionTitle}>Payment history</Text>
      {payments.length === 0 ? (
        <Text style={styles.emptyText}>No payments recorded</Text>
      ) : (
        <View style={styles.card}>
          {payments.map((pmt, i) => (
            <View key={pmt.id} style={[styles.payRow, i < payments.length - 1 && styles.lineBorder]}>
              <View style={styles.lineInfo}>
                <Text style={styles.lineTitle}>{formatCurrency(pmt.amount)}</Text>
                <Text style={styles.lineSub}>{formatDate(pmt.payment_date)} · {PAYMENT_METHOD_LABELS[pmt.method] || pmt.method}</Text>
                {pmt.reference ? <Text style={styles.lineSub}>Ref: {pmt.reference}</Text> : null}
              </View>
              {pmt.receipt_number && <Text style={styles.receiptNum}>{pmt.receipt_number}</Text>}
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        {invoice.status !== "paid" && invoice.status !== "cancelled" && (
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate("RecordPayment", { invoice })}
          >
            <Ionicons name="cash-outline" size={18} color={Colors.textOnPrimary} />
            <Text style={styles.actionText}>Record payment</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare} disabled={sharing}>
          <Ionicons name="share-outline" size={18} color={Colors.primary} />
          <Text style={styles.shareText}>{sharing ? "Generating..." : "Share PDF"}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function TotalRow({ label, value, color, bold }: { label: string; value: string; color?: string; bold?: boolean }) {
  return (
    <View style={styles.totalRow}>
      <Text style={[styles.totalLabel, bold && { fontWeight: "600" }]}>{label}</Text>
      <Text style={[styles.totalValue, bold && { fontWeight: "700" }, color ? { color } : {}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: 40 },
  headerCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.xl, marginBottom: Spacing.lg,
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.sm },
  invNumber: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  customerName: { fontSize: FontSize.md, color: Colors.textSecondary },
  date: { fontSize: FontSize.sm, color: Colors.textTertiary, marginTop: 2 },
  totalsCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.xl, marginBottom: Spacing.xl,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  totalLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  totalValue: { fontSize: FontSize.sm, color: Colors.text },
  sectionTitle: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text, marginBottom: Spacing.md },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, marginBottom: Spacing.xl,
  },
  lineRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: Spacing.sm },
  lineBorder: { borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight },
  lineInfo: { flex: 1 },
  lineTitle: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.text },
  lineSub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 1 },
  lineTotal: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  payRow: { paddingVertical: Spacing.sm },
  receiptNum: { fontSize: FontSize.xs, color: Colors.info, fontWeight: "500" },
  emptyText: { fontSize: FontSize.sm, color: Colors.textTertiary, marginBottom: Spacing.xl },
  actions: { gap: Spacing.md },
  actionBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: Spacing.sm,
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 48,
  },
  actionText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
  shareBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: Spacing.sm,
    borderRadius: BorderRadius.md, height: 48,
    borderWidth: 1, borderColor: Colors.primary,
  },
  shareText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: "600" },
});

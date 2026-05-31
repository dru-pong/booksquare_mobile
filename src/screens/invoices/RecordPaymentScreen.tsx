import React, { useState } from "react";
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { paymentsAPI } from "../../api";
import { formatCurrency, shareReceiptPdf } from "../../utils";
import type { Invoice } from "../../types";

const METHODS = [
  { key: "cash", label: "Cash", icon: "cash-outline" },
  { key: "momo", label: "Mobile Money", icon: "phone-portrait-outline" },
  { key: "bank", label: "Bank Transfer", icon: "business-outline" },
] as const;

export default function RecordPaymentScreen({ route, navigation }: any) {
  const invoice: Invoice = route.params.invoice;
  const [amount, setAmount] = useState(invoice.balance_due);
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRecord = async () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) return Alert.alert("Invalid", "Enter a valid amount.");
    if (numAmount > parseFloat(invoice.balance_due)) {
      return Alert.alert("Too much", `Cannot exceed balance of ${formatCurrency(invoice.balance_due)}`);
    }

    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const { data } = await paymentsAPI.create({
        invoice: invoice.id,
        amount: numAmount.toFixed(2),
        payment_date: today,
        method,
        reference,
        notes,
      });

      // Offer to share receipt
      Alert.alert("Payment recorded", `${formatCurrency(numAmount)} received.`, [
        {
          text: "Share receipt",
          onPress: async () => {
            try {
              if (data.receipt_number) {
                await shareReceiptPdf(data.id, data.receipt_number);
              }
            } catch {}
            navigation.goBack();
          },
        },
        { text: "Done", onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || "Failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Record payment</Text>
      <Text style={styles.invoiceLabel}>{invoice.invoice_number} · Balance: {formatCurrency(invoice.balance_due)}</Text>

      {/* Amount */}
      <Text style={styles.fieldLabel}>Amount (GH₵)</Text>
      <TextInput style={styles.amountInput} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={Colors.textTertiary} />

      {/* Method */}
      <Text style={styles.fieldLabel}>Payment method</Text>
      <View style={styles.methodRow}>
        {METHODS.map((m) => (
          <TouchableOpacity key={m.key} style={[styles.methodBtn, method === m.key && styles.methodActive]} onPress={() => setMethod(m.key)}>
            <Ionicons name={m.icon as any} size={20} color={method === m.key ? Colors.primary : Colors.textTertiary} />
            <Text style={[styles.methodText, method === m.key && styles.methodTextActive]}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Reference */}
      <Text style={styles.fieldLabel}>Reference (optional)</Text>
      <TextInput style={styles.input} value={reference} onChangeText={setReference} placeholder="e.g. MOMO-12345" placeholderTextColor={Colors.textTertiary} />

      {/* Notes */}
      <Text style={styles.fieldLabel}>Notes (optional)</Text>
      <TextInput style={[styles.input, { height: 60, textAlignVertical: "top" }]} value={notes} onChangeText={setNotes} placeholder="Any notes..." placeholderTextColor={Colors.textTertiary} multiline />

      <TouchableOpacity style={[styles.recordBtn, loading && { opacity: 0.6 }]} onPress={handleRecord} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.recordText}>Record payment</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: 40 },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text, marginBottom: Spacing.xs },
  invoiceLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xl },
  fieldLabel: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.lg },
  amountInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.lg, height: 56,
    fontSize: FontSize.xxl, fontWeight: "700", color: Colors.text, textAlign: "center",
  },
  methodRow: { flexDirection: "row", gap: Spacing.sm },
  methodBtn: {
    flex: 1, alignItems: "center", gap: 4,
    paddingVertical: Spacing.md, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 0.5, borderColor: Colors.border,
  },
  methodActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "08" },
  methodText: { fontSize: FontSize.xs, color: Colors.textTertiary },
  methodTextActive: { color: Colors.primary, fontWeight: "600" },
  input: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.lg, height: 48, fontSize: FontSize.md, color: Colors.text,
  },
  recordBtn: {
    backgroundColor: Colors.success, borderRadius: BorderRadius.md,
    height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.xxl,
  },
  recordText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

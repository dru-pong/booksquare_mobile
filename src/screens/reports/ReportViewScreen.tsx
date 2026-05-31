import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { PAYMENT_METHOD_LABELS, INVOICE_STATUS_LABELS } from "../../constants";
import { reportsAPI } from "../../api";
import { formatCurrency, formatDate, sharePdf } from "../../utils";
import { StatusBadge } from "../../components";

export default function ReportViewScreen({ route }: any) {
  const { reportKey, reportTitle, needsDate, customerId } = route.params;

  // Date range
  const today = new Date().toISOString().split("T")[0];
  const thirtyAgo = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
  const [dateFrom, setDateFrom] = useState(thirtyAgo);
  const [dateTo, setDateTo] = useState(today);

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (needsDate) { params.from = dateFrom; params.to = dateTo; }

      let res;
      switch (reportKey) {
        case "outstanding": res = await reportsAPI.outstanding(params); break;
        case "payments": res = await reportsAPI.payments(params); break;
        case "invoices": res = await reportsAPI.invoices(params); break;
        case "statement": res = await reportsAPI.customerStatement(customerId, params); break;
        case "cashbook": res = await reportsAPI.cashbook(params); break;
        default: return;
      }
      setData(res.data);
    } catch {
      Alert.alert("Error", "Could not load report.");
    }
    setLoading(false);
  }, [reportKey, dateFrom, dateTo, customerId]);

  useEffect(() => { load(); }, [load]);

  const handleExport = async (format: "csv" | "pdf") => {
    setExporting(true);
    try {
      const params: Record<string, string> = { format };
      if (needsDate) { params.from = dateFrom; params.to = dateTo; }

      let endpoint: string;
      switch (reportKey) {
        case "outstanding": endpoint = "/reports/outstanding/"; break;
        case "payments": endpoint = "/reports/payments/"; break;
        case "invoices": endpoint = "/reports/invoices/"; break;
        case "statement": endpoint = `/reports/customers/${customerId}/statement/`; break;
        case "cashbook": endpoint = "/reports/cashbook/"; break;
        default: return;
      }

      const qs = new URLSearchParams(params).toString();
      const filename = `${reportKey}_report.${format}`;
      await sharePdf(`${endpoint}?${qs}`, filename);
    } catch {
      Alert.alert("Error", `Could not export ${format.toUpperCase()}.`);
    }
    setExporting(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{reportTitle}</Text>

      {/* Date range (if needed) */}
      {needsDate && (
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Text style={styles.dateLabel}>From</Text>
            <TextInput style={styles.dateInput} value={dateFrom} onChangeText={setDateFrom} placeholder="YYYY-MM-DD" placeholderTextColor={Colors.textTertiary} />
          </View>
          <View style={styles.dateField}>
            <Text style={styles.dateLabel}>To</Text>
            <TextInput style={styles.dateInput} value={dateTo} onChangeText={setDateTo} placeholder="YYYY-MM-DD" placeholderTextColor={Colors.textTertiary} />
          </View>
          <TouchableOpacity style={styles.goBtn} onPress={load}>
            <Ionicons name="refresh-outline" size={20} color={Colors.textOnPrimary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Export buttons */}
      <View style={styles.exportRow}>
        <TouchableOpacity style={styles.exportBtn} onPress={() => handleExport("pdf")} disabled={exporting}>
          <Ionicons name="document-outline" size={16} color={Colors.primary} />
          <Text style={styles.exportText}>PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportBtn} onPress={() => handleExport("csv")} disabled={exporting}>
          <Ionicons name="grid-outline" size={16} color={Colors.primary} />
          <Text style={styles.exportText}>CSV</Text>
        </TouchableOpacity>
        {exporting && <ActivityIndicator size="small" color={Colors.primary} />}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 60 }} />
      ) : data ? (
        <ReportContent reportKey={reportKey} data={data} />
      ) : null}
    </ScrollView>
  );
}

function ReportContent({ reportKey, data }: { reportKey: string; data: any }) {
  switch (reportKey) {
    case "outstanding": return <OutstandingReport data={data} />;
    case "payments": return <PaymentReport data={data} />;
    case "invoices": return <InvoiceReport data={data} />;
    case "statement": return <StatementReport data={data} />;
    case "cashbook": return <CashbookReport data={data} />;
    default: return null;
  }
}

function SummaryCard({ items }: { items: { label: string; value: string; color?: string }[] }) {
  return (
    <View style={styles.summaryCard}>
      {items.map((item, i) => (
        <View key={i} style={[styles.summaryItem, i < items.length - 1 && styles.summaryBorder]}>
          <Text style={styles.summaryLabel}>{item.label}</Text>
          <Text style={[styles.summaryValue, item.color ? { color: item.color } : {}]}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}

function OutstandingReport({ data }: { data: any }) {
  return (
    <>
      <SummaryCard items={[
        { label: "Total outstanding", value: formatCurrency(data.total_outstanding), color: Colors.danger },
        { label: "Invoices", value: String(data.count) },
      ]} />
      {(data.invoices || []).map((inv: any, i: number) => (
        <View key={i} style={styles.itemRow}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{inv.invoice_number}</Text>
            <Text style={styles.itemSub}>{inv.customer} · {formatDate(inv.issue_date)}</Text>
          </View>
          <View style={styles.itemRight}>
            <Text style={styles.itemAmount}>{formatCurrency(inv.balance_due)}</Text>
            <StatusBadge status={inv.status} />
          </View>
        </View>
      ))}
    </>
  );
}

function PaymentReport({ data }: { data: any }) {
  return (
    <>
      <SummaryCard items={[
        { label: "Total received", value: formatCurrency(data.total_received), color: Colors.success },
        { label: "Payments", value: String(data.count) },
        ...Object.entries(data.by_method || {}).map(([k, v]) => ({
          label: k, value: formatCurrency(v as string),
        })),
      ]} />
      {(data.payments || []).map((pmt: any, i: number) => (
        <View key={i} style={styles.itemRow}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{pmt.customer}</Text>
            <Text style={styles.itemSub}>{pmt.invoice_number} · {PAYMENT_METHOD_LABELS[pmt.method] || pmt.method}</Text>
          </View>
          <View style={styles.itemRight}>
            <Text style={[styles.itemAmount, { color: Colors.success }]}>{formatCurrency(pmt.amount)}</Text>
            <Text style={styles.itemDate}>{formatDate(pmt.payment_date)}</Text>
          </View>
        </View>
      ))}
    </>
  );
}

function InvoiceReport({ data }: { data: any }) {
  return (
    <>
      <SummaryCard items={[
        { label: "Total invoiced", value: formatCurrency(data.total_invoiced) },
        { label: "Count", value: String(data.count) },
        ...Object.entries(data.by_status || {}).map(([k, v]) => ({
          label: INVOICE_STATUS_LABELS[k] || k, value: String(v),
        })),
      ]} />
      {(data.invoices || []).map((inv: any, i: number) => (
        <View key={i} style={styles.itemRow}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{inv.invoice_number}</Text>
            <Text style={styles.itemSub}>{inv.customer} · {formatDate(inv.issue_date)}</Text>
          </View>
          <View style={styles.itemRight}>
            <Text style={styles.itemAmount}>{formatCurrency(inv.total_amount)}</Text>
            <StatusBadge status={inv.status} />
          </View>
        </View>
      ))}
    </>
  );
}

function StatementReport({ data }: { data: any }) {
  const cust = data.customer || {};
  const summary = data.summary || {};
  return (
    <>
      <SummaryCard items={[
        { label: "Total invoiced", value: formatCurrency(summary.total_invoiced) },
        { label: "Total paid", value: formatCurrency(summary.total_paid), color: Colors.success },
        { label: "Balance", value: formatCurrency(summary.balance), color: parseFloat(summary.balance) > 0 ? Colors.danger : Colors.success },
      ]} />
      <Text style={styles.sectionTitle}>Invoices</Text>
      {(data.invoices || []).map((inv: any, i: number) => (
        <View key={i} style={styles.itemRow}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{inv.invoice_number}</Text>
            <Text style={styles.itemSub}>{formatDate(inv.issue_date)}</Text>
          </View>
          <View style={styles.itemRight}>
            <Text style={styles.itemAmount}>{formatCurrency(inv.balance_due)}</Text>
            <StatusBadge status={inv.status} />
          </View>
        </View>
      ))}
      <Text style={styles.sectionTitle}>Payments</Text>
      {(data.payments || []).map((pmt: any, i: number) => (
        <View key={i} style={styles.itemRow}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle}>{formatCurrency(pmt.amount)}</Text>
            <Text style={styles.itemSub}>{pmt.invoice_number} · {formatDate(pmt.payment_date)}</Text>
          </View>
        </View>
      ))}
    </>
  );
}

function CashbookReport({ data }: { data: any }) {
  return (
    <>
      <SummaryCard items={[
        { label: "Total owed", value: formatCurrency(data.total_owed), color: Colors.danger },
        { label: "Total settled", value: formatCurrency(data.total_settled), color: Colors.success },
        { label: "Entries", value: String(data.count) },
      ]} />
      {(data.entries || []).map((e: any, i: number) => (
        <View key={i} style={styles.itemRow}>
          <View style={styles.itemInfo}>
            <Text style={[styles.itemTitle, e.is_settled && { textDecorationLine: "line-through", color: Colors.textTertiary }]}>{e.debtor_name}</Text>
            <Text style={styles.itemSub}>{formatDate(e.date_recorded)}{e.description ? ` · ${e.description}` : ""}</Text>
          </View>
          <Text style={[styles.itemAmount, { color: e.is_settled ? Colors.success : Colors.danger }]}>
            {formatCurrency(e.amount)}
          </Text>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: 40 },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text, marginBottom: Spacing.lg },

  dateRow: { flexDirection: "row", gap: Spacing.sm, marginBottom: Spacing.lg, alignItems: "flex-end" },
  dateField: { flex: 1 },
  dateLabel: { fontSize: FontSize.xs, color: Colors.textSecondary, marginBottom: 4 },
  dateInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.sm,
    borderWidth: 0.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.md, height: 40, fontSize: FontSize.sm, color: Colors.text,
  },
  goBtn: {
    width: 40, height: 40, borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primary, justifyContent: "center", alignItems: "center",
  },

  exportRow: { flexDirection: "row", gap: Spacing.sm, marginBottom: Spacing.xl },
  exportBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm, borderWidth: 0.5, borderColor: Colors.primary,
  },
  exportText: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.primary },

  summaryCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.lg, marginBottom: Spacing.xl,
    flexDirection: "row", flexWrap: "wrap",
  },
  summaryItem: { width: "50%", paddingVertical: Spacing.sm },
  summaryBorder: {},
  summaryLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  summaryValue: { fontSize: FontSize.lg, fontWeight: "700", color: Colors.text, marginTop: 2 },

  sectionTitle: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.md },

  itemRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.text },
  itemSub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  itemRight: { alignItems: "flex-end", gap: 4 },
  itemAmount: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  itemDate: { fontSize: FontSize.xs, color: Colors.textTertiary },
});

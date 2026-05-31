import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { printerAPI } from "../../api";
import { formatCurrency, formatDate } from "../../utils";
import { StatCard, StatusBadge } from "../../components";
import type { Printer, PrintJob, CashAdvance } from "../../types";

export default function PrinterDetailScreen({ route, navigation }: any) {
  const { printerId } = route.params;
  const [printer, setPrinter] = useState<Printer | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [jobs, setJobs] = useState<PrintJob[]>([]);
  const [advances, setAdvances] = useState<CashAdvance[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, sRes, jRes, aRes] = await Promise.all([
        printerAPI.printers.get(printerId),
        printerAPI.printers.summary(printerId),
        printerAPI.jobs.list({ printer: String(printerId) }),
        printerAPI.advances.list({ printer: String(printerId) }),
      ]);
      setPrinter(pRes.data);
      setSummary(sRes.data);
      setJobs(jRes.data.results || jRes.data);
      setAdvances(aRes.data.results || aRes.data);
    } catch {}
    setLoading(false);
  }, [printerId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  if (loading && !printer) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (!printer) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Printer not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 90 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
      >
        {/* Header */}
        <View style={styles.headerCard}>
          <Text style={styles.name}>{printer.name}</Text>
          {printer.phone ? <Text style={styles.contact}>{printer.phone}</Text> : null}
          {printer.address ? <Text style={styles.contact}>{printer.address}</Text> : null}
        </View>

        {/* Summary */}
        {summary && (
          <View style={styles.statRow}>
            <StatCard icon="cash-outline" iconColor={Colors.info} label="Total quoted" value={formatCurrency(summary.total_quoted)} />
            <StatCard icon="arrow-up-outline" iconColor={Colors.accent} label="Advances" value={formatCurrency(summary.total_advances)} />
            <StatCard icon="wallet-outline" iconColor={parseFloat(summary.net_position) > 0 ? Colors.warning : Colors.success} label="Net owed" value={formatCurrency(summary.net_position)} />
          </View>
        )}

        {/* Print jobs */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Print jobs ({jobs.length})</Text>
          <TouchableOpacity onPress={() => navigation.navigate("PrintJobForm", { printerId })}>
            <Text style={styles.addLink}>+ Add job</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          {jobs.length === 0 ? (
            <Text style={styles.muted}>No print jobs yet.</Text>
          ) : (
            jobs.map((j, idx) => (
              <TouchableOpacity
                key={j.id}
                style={[styles.jobRow, idx > 0 && styles.rowBorder]}
                onPress={() => navigation.navigate("PrintJobDetail", { jobId: j.id })}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.jobTop}>
                    <Text style={styles.jobNum}>{j.job_number}</Text>
                    <StatusBadge status={j.status} />
                  </View>
                  <Text style={styles.jobDesc} numberOfLines={1}>{j.description}</Text>
                  <Text style={styles.jobMeta}>
                    Quoted {formatCurrency(j.quoted_amount)} · Net {formatCurrency(j.net_owed)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Advances */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Cash advances ({advances.length})</Text>
          <TouchableOpacity onPress={() => navigation.navigate("CashAdvanceForm", { printerId })}>
            <Text style={styles.addLink}>+ Add advance</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          {advances.length === 0 ? (
            <Text style={styles.muted}>No advances recorded.</Text>
          ) : (
            advances.map((a, idx) => (
              <View key={a.id} style={[styles.advRow, idx > 0 && styles.rowBorder]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.advPurpose} numberOfLines={1}>{a.purpose}</Text>
                  <Text style={styles.advMeta}>
                    {formatDate(a.advance_date)}
                    {a.job_number ? ` · ${a.job_number}` : " · floating"}
                  </Text>
                </View>
                <Text style={styles.advAmount}>{formatCurrency(a.amount)}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.advanceBtn}
        onPress={() => navigation.navigate("CashAdvanceForm", { printerId })}
      >
        <Ionicons name="add" size={20} color={Colors.textOnPrimary} />
        <Text style={styles.advanceText}>Record advance</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background },
  muted: { fontSize: FontSize.sm, color: Colors.textTertiary, padding: Spacing.lg },
  headerCard: { padding: Spacing.xl, backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  name: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  contact: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  statRow: { flexDirection: "row", gap: Spacing.md, paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: Spacing.xl, marginBottom: Spacing.sm, marginHorizontal: Spacing.xl },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.textSecondary },
  addLink: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: "500" },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, marginHorizontal: Spacing.xl, paddingHorizontal: Spacing.lg },
  rowBorder: { borderTopWidth: 0.5, borderTopColor: Colors.borderLight },
  jobRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, paddingVertical: Spacing.lg },
  jobTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  jobNum: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text },
  jobDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  jobMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  advRow: { flexDirection: "row", alignItems: "center", paddingVertical: Spacing.lg },
  advPurpose: { fontSize: FontSize.md, color: Colors.text },
  advMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  advAmount: { fontSize: FontSize.md, fontWeight: "600", color: Colors.accentDark },
  advanceBtn: {
    position: "absolute", left: 20, right: 20, bottom: 20, height: 52,
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    flexDirection: "row", justifyContent: "center", alignItems: "center", gap: Spacing.sm,
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
  advanceText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

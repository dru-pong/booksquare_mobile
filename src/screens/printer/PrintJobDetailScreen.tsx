import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { printerAPI } from "../../api";
import { formatCurrency, formatDate } from "../../utils";
import { StatusBadge } from "../../components";
import type { PrintJob } from "../../types";

export default function PrintJobDetailScreen({ route, navigation }: any) {
  const { jobId } = route.params;
  const [job, setJob] = useState<PrintJob | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await printerAPI.jobs.get(jobId);
      setJob(data);
    } catch {}
    setLoading(false);
  }, [jobId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const handleSettle = () => {
    if (!job) return;
    Alert.alert("Settle job", `Mark ${job.job_number} as settled? Net owed is ${formatCurrency(job.net_owed)}.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Settle",
        onPress: async () => {
          try {
            await printerAPI.jobs.settle(job.id);
            load();
          } catch {
            Alert.alert("Error", "Could not settle job.");
          }
        },
      },
    ]);
  };

  if (loading && !job) {
    return <View style={styles.center}><ActivityIndicator color={Colors.primary} /></View>;
  }
  if (!job) {
    return <View style={styles.center}><Text style={styles.muted}>Job not found.</Text></View>;
  }

  const advances = job.advances || [];
  const canSettle = job.status !== "settled" && job.status !== "cancelled";

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: canSettle ? 90 : Spacing.xxl }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[Colors.primary]} />}
      >
        {/* Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <Text style={styles.jobNum}>{job.job_number}</Text>
            <StatusBadge status={job.status} />
          </View>
          <Text style={styles.printer}>{job.printer_name}</Text>
          <Text style={styles.desc}>{job.description}</Text>
          <Text style={styles.date}>Job date {formatDate(job.job_date)}</Text>
        </View>

        {/* Reconciliation */}
        <Text style={styles.sectionTitle}>Reconciliation</Text>
        <View style={styles.card}>
          <Row label="Quoted amount" value={formatCurrency(job.quoted_amount)} />
          <Row label="Total advances" value={`− ${formatCurrency(job.total_advances)}`} valueColor={Colors.accentDark} />
          <View style={styles.netRow}>
            <Text style={styles.netLabel}>Net owed</Text>
            <Text style={[styles.netValue, parseFloat(job.net_owed) > 0 ? { color: Colors.warning } : { color: Colors.success }]}>
              {formatCurrency(job.net_owed)}
            </Text>
          </View>
        </View>

        {/* Advances */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Advances ({advances.length})</Text>
          <TouchableOpacity onPress={() => navigation.navigate("CashAdvanceForm", { printerId: job.printer, printJobId: job.id })}>
            <Text style={styles.addLink}>+ Add</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          {advances.length === 0 ? (
            <Text style={styles.muted}>No advances against this job.</Text>
          ) : (
            advances.map((a, idx) => (
              <View key={a.id} style={[styles.advRow, idx > 0 && styles.rowBorder]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.advPurpose} numberOfLines={1}>{a.purpose}</Text>
                  <Text style={styles.advMeta}>{formatDate(a.advance_date)}</Text>
                </View>
                <Text style={styles.advAmount}>{formatCurrency(a.amount)}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {canSettle && (
        <TouchableOpacity style={styles.settleBtn} onPress={handleSettle}>
          <Ionicons name="checkmark-circle" size={20} color={Colors.textOnPrimary} />
          <Text style={styles.settleText}>Mark as settled</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background },
  muted: { fontSize: FontSize.sm, color: Colors.textTertiary, padding: Spacing.lg },
  headerCard: { padding: Spacing.xl, backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  jobNum: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.text },
  printer: { fontSize: FontSize.md, color: Colors.text, marginTop: Spacing.sm },
  desc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  date: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: Spacing.sm },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.textSecondary, marginTop: Spacing.xl, marginBottom: Spacing.sm, marginHorizontal: Spacing.xl },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: Spacing.xl, marginBottom: Spacing.sm, marginHorizontal: Spacing.xl },
  addLink: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: "500" },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 0.5, borderColor: Colors.border, marginHorizontal: Spacing.xl, paddingHorizontal: Spacing.lg },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: Spacing.md },
  rowLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  rowValue: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.text },
  netRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: Spacing.lg, borderTopWidth: 0.5, borderTopColor: Colors.border },
  netLabel: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text },
  netValue: { fontSize: FontSize.lg, fontWeight: "700" },
  rowBorder: { borderTopWidth: 0.5, borderTopColor: Colors.borderLight },
  advRow: { flexDirection: "row", alignItems: "center", paddingVertical: Spacing.lg },
  advPurpose: { fontSize: FontSize.md, color: Colors.text },
  advMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  advAmount: { fontSize: FontSize.md, fontWeight: "600", color: Colors.accentDark },
  settleBtn: {
    position: "absolute", left: 20, right: 20, bottom: 20, height: 52,
    backgroundColor: Colors.success, borderRadius: BorderRadius.md,
    flexDirection: "row", justifyContent: "center", alignItems: "center", gap: Spacing.sm,
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
  settleText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

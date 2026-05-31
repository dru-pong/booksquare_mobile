import React from "react";
import {
  View, Text, ScrollView, RefreshControl,
  TouchableOpacity, StyleSheet, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { PAYMENT_METHOD_LABELS } from "../../constants";
import { formatCurrency, formatDateShort } from "../../utils";
import { useAuth } from "../../contexts/AuthContext";
import { useDashboardData } from "../../hooks";
import { StatCard } from "../../components";
import DonutChart from "../../components/DonutChart";
import BarChart from "../../components/BarChart";

export default function DashboardScreen({ navigation }: any) {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useDashboardData();

  const greeting = getGreeting();
  const firstName = user?.first_name || user?.username || "there";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} colors={[Colors.primary]} />}
    >
      {/* Header — greeting only (hamburger is in the nav bar now) */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.name}>{firstName}</Text>
        </View>
      </View>

      {error && (
        <View style={styles.errorCard}>
          <Ionicons name="cloud-offline-outline" size={18} color={Colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Stat cards — 2x2 grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatCard
            icon="alert-circle-outline"
            iconColor={Colors.danger}
            label="Outstanding"
            value={formatCurrency(data.totalOutstanding)}
          />
          <StatCard
            icon="trending-up-outline"
            iconColor={Colors.success}
            label="Received this month"
            value={formatCurrency(data.paymentsThisMonth)}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            icon="people-outline"
            iconColor={Colors.info}
            label="Active customers"
            value={String(data.activeCustomers)}
          />
          <StatCard
            icon="document-text-outline"
            iconColor={Colors.primary}
            label="Invoices (6 mo)"
            value={String(data.invoicesIssued)}
          />
        </View>
      </View>

      {/* Donut chart */}
      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Invoice status</Text>
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 40 }} />
        ) : (
          <DonutChart data={data.statusBreakdown} />
        )}
      </View>

      {/* Bar chart */}
      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Monthly revenue</Text>
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginVertical: 40 }} />
        ) : (
          <BarChart data={data.monthlyRevenue} />
        )}
      </View>

      {/* Recent activity */}
      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Recent payments</Text>
        {data.recentPayments.length === 0 ? (
          <Text style={styles.emptyText}>No payments yet</Text>
        ) : (
          data.recentPayments.map((pmt, i) => (
            <View
              key={pmt.id || i}
              style={[styles.activityRow, i < data.recentPayments.length - 1 && styles.activityBorder]}
            >
              <View style={styles.activityIcon}>
                <Ionicons
                  name={pmt.method === "momo" ? "phone-portrait-outline" : pmt.method === "bank" ? "business-outline" : "cash-outline"}
                  size={18}
                  color={Colors.success}
                />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityName} numberOfLines={1}>
                  {pmt.customer_name}
                </Text>
                <Text style={styles.activitySub}>
                  {pmt.invoice_number} · {PAYMENT_METHOD_LABELS[pmt.method] || pmt.method}
                </Text>
              </View>
              <View style={styles.activityRight}>
                <Text style={styles.activityAmount}>{formatCurrency(pmt.amount)}</Text>
                <Text style={styles.activityDate}>{formatDateShort(pmt.payment_date)}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  headerRow: { marginBottom: Spacing.xl },
  greeting: { fontSize: FontSize.sm, color: Colors.textSecondary },
  name: { fontSize: FontSize.xxl, fontWeight: "700", color: Colors.text },
  errorCard: {
    flexDirection: "row", alignItems: "center", gap: Spacing.sm,
    backgroundColor: Colors.danger + "10", borderRadius: BorderRadius.md,
    padding: Spacing.md, marginBottom: Spacing.lg,
  },
  errorText: { fontSize: FontSize.sm, color: Colors.danger, flex: 1 },
  statsGrid: { gap: Spacing.md, marginBottom: Spacing.xl },
  statsRow: { flexDirection: "row", gap: Spacing.md },
  chartCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.xl, marginBottom: Spacing.lg,
  },
  sectionTitle: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text, marginBottom: Spacing.lg },
  activityRow: { flexDirection: "row", alignItems: "center", paddingVertical: Spacing.md },
  activityBorder: { borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight },
  activityIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.success + "15",
    justifyContent: "center", alignItems: "center", marginRight: Spacing.md,
  },
  activityInfo: { flex: 1 },
  activityName: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.text },
  activitySub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 1 },
  activityRight: { alignItems: "flex-end" },
  activityAmount: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.success },
  activityDate: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 1 },
  emptyText: { fontSize: FontSize.sm, color: Colors.textTertiary, textAlign: "center", paddingVertical: Spacing.xl },
});

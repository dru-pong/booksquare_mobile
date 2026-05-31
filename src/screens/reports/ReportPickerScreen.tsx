import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";

const REPORTS = [
  {
    key: "outstanding",
    title: "Outstanding balances",
    subtitle: "All unpaid and partially paid invoices",
    icon: "alert-circle-outline" as const,
    color: Colors.danger,
    needsDate: false,
    needsCustomer: false,
  },
  {
    key: "payments",
    title: "Payment summary",
    subtitle: "Payments received in a date range",
    icon: "trending-up-outline" as const,
    color: Colors.success,
    needsDate: true,
    needsCustomer: false,
  },
  {
    key: "invoices",
    title: "Invoice summary",
    subtitle: "Invoices issued in a date range",
    icon: "document-text-outline" as const,
    color: Colors.primary,
    needsDate: true,
    needsCustomer: false,
  },
  {
    key: "statement",
    title: "Customer statement",
    subtitle: "Full account history for one customer",
    icon: "person-outline" as const,
    color: Colors.info,
    needsDate: false,
    needsCustomer: true,
  },
  {
    key: "cashbook",
    title: "Cashbook summary",
    subtitle: "Outstanding debts overview",
    icon: "wallet-outline" as const,
    color: Colors.accent,
    needsDate: false,
    needsCustomer: false,
  },
];

export default function ReportPickerScreen({ navigation }: any) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Reports</Text>
      <Text style={styles.sub}>Choose a report to generate</Text>

      {REPORTS.map((report) => (
        <TouchableOpacity
          key={report.key}
          style={styles.card}
          onPress={() => {
            if (report.needsCustomer) {
              navigation.navigate("CustomerPicker", { reportKey: report.key, reportTitle: report.title });
            } else {
              navigation.navigate("ReportView", {
                reportKey: report.key,
                reportTitle: report.title,
                needsDate: report.needsDate,
              });
            }
          }}
        >
          <View style={[styles.iconWrap, { backgroundColor: report.color + "15" }]}>
            <Ionicons name={report.icon} size={24} color={report.color} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{report.title}</Text>
            <Text style={styles.cardSub}>{report.subtitle}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  heading: { fontSize: FontSize.xxl, fontWeight: "700", color: Colors.text },
  sub: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xl },
  card: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.lg, marginBottom: Spacing.md,
  },
  iconWrap: {
    width: 48, height: 48, borderRadius: 14,
    justifyContent: "center", alignItems: "center", marginRight: Spacing.lg,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text },
  cardSub: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
});

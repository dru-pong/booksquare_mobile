import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, FontSize, BorderRadius, Spacing } from "../constants/theme";
import {
  INVOICE_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  PRINT_JOB_STATUS_LABELS,
} from "../constants";

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  // invoices
  paid:      { bg: Colors.paid + "20",      text: Colors.paid },
  partial:   { bg: Colors.partial + "20",   text: Colors.partial },
  unpaid:    { bg: Colors.unpaid + "20",    text: Colors.unpaid },
  cancelled: { bg: Colors.cancelled + "20", text: Colors.cancelled },
  // orders
  pending:   { bg: Colors.info + "20",      text: Colors.info },
  fulfilled: { bg: Colors.success + "20",   text: Colors.success },
  // print jobs
  in_progress: { bg: Colors.warning + "20", text: Colors.warning },
  completed: { bg: Colors.primaryLight + "20", text: Colors.primaryLight },
  settled:   { bg: Colors.success + "20",   text: Colors.success },
};

const ALL_LABELS: Record<string, string> = {
  ...INVOICE_STATUS_LABELS,
  ...ORDER_STATUS_LABELS,
  ...PRINT_JOB_STATUS_LABELS,
};

export default function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.unpaid;
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>
        {ALL_LABELS[status] || status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: FontSize.xs,
    fontWeight: "600",
  },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { Colors, FontSize, Spacing, BorderRadius } from "../constants/theme";
import { INVOICE_STATUS_LABELS } from "../constants";

interface Slice {
  status: string;
  count: number;
  color: string;
}

interface Props {
  data: Slice[];
  size?: number;
  strokeWidth?: number;
}

export default function DonutChart({ data, size = 160, strokeWidth = 28 }: Props) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyCircle}>
          <Text style={styles.emptyText}>No invoices</Text>
        </View>
      </View>
    );
  }

  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulated = 0;
  const arcs = data.map((slice) => {
    const pct = slice.count / total;
    const offset = accumulated;
    accumulated += pct;
    return { ...slice, pct, offset };
  });

  return (
    <View style={styles.container}>
      <View style={styles.chartRow}>
        {/* Donut SVG */}
        <View>
          <Svg width={size} height={size}>
            {/* Background circle */}
            <Circle
              cx={cx} cy={cy} r={radius}
              fill="none" stroke={Colors.borderLight}
              strokeWidth={strokeWidth}
            />
            {/* Arcs */}
            {arcs.map((arc, i) => (
              <Circle
                key={arc.status}
                cx={cx} cy={cy} r={radius}
                fill="none"
                stroke={arc.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference * arc.pct} ${circumference * (1 - arc.pct)}`}
                strokeDashoffset={-circumference * arc.offset}
                strokeLinecap="round"
                transform={`rotate(-90 ${cx} ${cy})`}
              />
            ))}
          </Svg>
          {/* Center text */}
          <View style={[styles.centerLabel, { width: size, height: size }]}>
            <Text style={styles.centerNumber}>{total}</Text>
            <Text style={styles.centerText}>invoices</Text>
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {arcs.map((arc) => (
            <View key={arc.status} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: arc.color }]} />
              <Text style={styles.legendLabel}>
                {INVOICE_STATUS_LABELS[arc.status] || arc.status}
              </Text>
              <Text style={styles.legendCount}>{arc.count}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  chartRow: { flexDirection: "row", alignItems: "center", gap: Spacing.xl },
  centerLabel: {
    position: "absolute", justifyContent: "center", alignItems: "center",
  },
  centerNumber: { fontSize: FontSize.xxl, fontWeight: "700", color: Colors.text },
  centerText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  legend: { gap: Spacing.sm },
  legendRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1 },
  legendCount: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text },
  emptyCircle: {
    width: 160, height: 160, borderRadius: 80,
    borderWidth: 20, borderColor: Colors.borderLight,
    justifyContent: "center", alignItems: "center",
  },
  emptyText: { fontSize: FontSize.sm, color: Colors.textTertiary },
});

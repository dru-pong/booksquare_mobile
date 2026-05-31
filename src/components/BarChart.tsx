import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../constants/theme";
import { formatCurrencyCompact } from "../utils";

interface Bar {
  month: string;
  amount: number;
}

interface Props {
  data: Bar[];
  height?: number;
}

export default function BarChart({ data, height = 140 }: Props) {
  const maxVal = Math.max(...data.map((d) => d.amount), 1);

  return (
    <View style={styles.container}>
      <View style={[styles.barsRow, { height }]}>
        {data.map((bar, i) => {
          const barHeight = Math.max((bar.amount / maxVal) * height * 0.85, 4);
          return (
            <View key={i} style={styles.barCol}>
              <Text style={styles.barValue}>
                {bar.amount > 0 ? formatCurrencyCompact(bar.amount) : ""}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: barHeight,
                      backgroundColor: bar.amount > 0 ? Colors.primary : Colors.borderLight,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{bar.month}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
  },
  barValue: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  barTrack: {
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  barFill: {
    width: "70%",
    borderRadius: BorderRadius.sm,
    minHeight: 4,
  },
  barLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginTop: 6,
  },
});

import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { customersAPI } from "../../api";
import { SearchBar } from "../../components";
import type { Customer } from "../../types";

export default function CustomerPickerScreen({ route, navigation }: any) {
  const { reportKey, reportTitle } = route.params;
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      const { data } = await customersAPI.list(params);
      setCustomers(data.results || data);
    })();
  }, [search]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Select customer</Text>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search..." />
      </View>
      <FlatList
        data={customers}
        keyExtractor={(c) => String(c.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              navigation.replace("ReportView", {
                reportKey,
                reportTitle: `${reportTitle}: ${item.name}`,
                needsDate: false,
                customerId: item.id,
              })
            }
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.name[0]?.toUpperCase()}</Text>
            </View>
            <Text style={styles.name}>{item.name}</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
  title: { fontSize: FontSize.lg, fontWeight: "600", color: Colors.text, marginBottom: Spacing.lg },
  row: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.info + "15", justifyContent: "center", alignItems: "center",
    marginRight: Spacing.md,
  },
  avatarText: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.info },
  name: { flex: 1, fontSize: FontSize.md, color: Colors.text },
});

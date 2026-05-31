import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";

interface DrawerItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
  color?: string;
}

function DrawerItem({ icon, label, onPress, active, color }: DrawerItemProps) {
  return (
    <TouchableOpacity
      style={[styles.item, active && styles.itemActive]}
      onPress={onPress}
    >
      <Ionicons
        name={icon}
        size={22}
        color={active ? Colors.primary : color || Colors.textSecondary}
      />
      <Text
        style={[
          styles.itemLabel,
          active && styles.itemLabelActive,
          color ? { color } : {},
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function DrawerContent(props: any) {
  const { navigation } = props;
  const { user, logout } = useAuth();

  const initials = user
    ? (user.first_name?.[0] || user.username[0]).toUpperCase()
    : "?";

  const goTo = (screen: string) => {
    navigation.closeDrawer();
    // Navigate to the hidden tab inside the tab navigator
    navigation.navigate("Main", { screen });
  };

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          navigation.closeDrawer();
          await logout();
        },
      },
    ]);
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.container}>
      {/* User header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.userName}>
            {user?.first_name && user?.last_name
              ? `${user.first_name} ${user.last_name}`
              : user?.username}
          </Text>
          {user?.organization && (
            <Text style={styles.orgName}>{user.organization.name}</Text>
          )}
        </View>
      </View>

      <View style={styles.divider} />

      {/* Navigation */}
      <View style={styles.section}>
        <DrawerItem icon="home-outline" label="Dashboard" onPress={() => goTo("Dashboard")} />
        <DrawerItem icon="people-outline" label="Customers" onPress={() => goTo("Customers")} />
        <DrawerItem icon="document-text-outline" label="Invoices" onPress={() => goTo("Invoices")} />
        <DrawerItem icon="book-outline" label="Books" onPress={() => goTo("Books")} />
        <DrawerItem icon="wallet-outline" label="Cash Book" onPress={() => goTo("Cashbook")} />
        <DrawerItem icon="bar-chart-outline" label="Reports" onPress={() => goTo("Reports")} />
        <DrawerItem icon="cart-outline" label="Orders" onPress={() => goTo("Orders")} />
        <DrawerItem icon="print-outline" label="Printers" onPress={() => goTo("Printers")} />
      </View>

      <View style={styles.divider} />

      {/* Account */}
      <View style={styles.section}>
        <DrawerItem icon="person-outline" label="Profile & Settings" onPress={() => goTo("Profile")} />
        <DrawerItem icon="log-out-outline" label="Log out" onPress={handleLogout} color={Colors.danger} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>BookSquare v1.0</Text>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xl,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
  },
  avatarText: { fontSize: FontSize.lg, fontWeight: "700", color: Colors.textOnPrimary },
  headerInfo: { marginLeft: Spacing.md, flex: 1 },
  userName: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text },
  orgName: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  divider: {
    height: 0.5, backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg, marginVertical: Spacing.sm,
  },
  section: { paddingVertical: Spacing.xs },
  item: {
    flexDirection: "row", alignItems: "center", gap: Spacing.lg,
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    marginHorizontal: Spacing.sm, borderRadius: BorderRadius.md,
  },
  itemActive: { backgroundColor: Colors.primary + "10" },
  itemLabel: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: "500" },
  itemLabelActive: { color: Colors.primary, fontWeight: "600" },
  footer: {
    marginTop: "auto",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.xl,
  },
  footerText: { fontSize: FontSize.xs, color: Colors.textTertiary },
});

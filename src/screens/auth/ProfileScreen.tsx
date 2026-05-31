import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, TextInput, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { authAPI } from "../../api";

export default function ProfileScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const [changingPw, setChangingPw] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => logout() },
    ]);
  };

  const handleLogoutAll = () => {
    Alert.alert("Log out everywhere", "This will end all your sessions on every device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out all",
        style: "destructive",
        onPress: async () => {
          try {
            await authAPI.logoutAll();
          } catch {}
          await logout();
        },
      },
    ]);
  };

  const handleChangePw = async () => {
    if (!currentPw || !newPw) return Alert.alert("Missing", "Fill in both fields.");
    if (newPw.length < 8) return Alert.alert("Too short", "New password must be 8+ characters.");
    setPwLoading(true);
    try {
      await authAPI.changePassword(currentPw, newPw);
      Alert.alert("Done", "Password changed. Please log in again.");
      await logout();
    } catch (err: any) {
      Alert.alert("Failed", err.response?.data?.current_password?.[0] || "Could not change password.");
    } finally {
      setPwLoading(false);
    }
  };

  const initials = user
    ? (user.first_name?.[0] || user.username[0]).toUpperCase()
    : "?";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar + name */}
      <View style={styles.avatarRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.nameCol}>
          <Text style={styles.name}>
            {user?.first_name && user?.last_name
              ? `${user.first_name} ${user.last_name}`
              : user?.username}
          </Text>
          {user?.organization && (
            <Text style={styles.org}>{user.organization.name}</Text>
          )}
        </View>
      </View>

      {/* Info rows */}
      <View style={styles.card}>
        <InfoRow icon="person-outline" label="Username" value={user?.username || ""} />
        <InfoRow icon="mail-outline" label="Email" value={user?.email || "Not set"} />
        <InfoRow icon="call-outline" label="Phone" value={user?.phone || "Not set"} />
      </View>

      {/* Change password */}
      <TouchableOpacity style={styles.card} onPress={() => setChangingPw(!changingPw)}>
        <View style={styles.menuRow}>
          <Ionicons name="key-outline" size={20} color={Colors.textSecondary} />
          <Text style={styles.menuText}>Change password</Text>
          <Ionicons name={changingPw ? "chevron-up" : "chevron-down"} size={18} color={Colors.textTertiary} />
        </View>
      </TouchableOpacity>

      {changingPw && (
        <View style={styles.card}>
          <TextInput style={styles.pwInput} placeholder="Current password" secureTextEntry value={currentPw} onChangeText={setCurrentPw} placeholderTextColor={Colors.textTertiary} />
          <TextInput style={styles.pwInput} placeholder="New password (8+)" secureTextEntry value={newPw} onChangeText={setNewPw} placeholderTextColor={Colors.textTertiary} />
          <TouchableOpacity style={styles.pwButton} onPress={handleChangePw} disabled={pwLoading}>
            {pwLoading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.pwButtonText}>Update password</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* Actions */}
      <TouchableOpacity style={styles.card} onPress={handleLogout}>
        <View style={styles.menuRow}>
          <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
          <Text style={[styles.menuText, { color: Colors.danger }]}>Log out</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.card} onPress={handleLogoutAll}>
        <View style={styles.menuRow}>
          <Ionicons name="close-circle-outline" size={20} color={Colors.danger} />
          <Text style={[styles.menuText, { color: Colors.danger }]}>Log out everywhere</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon as any} size={18} color={Colors.textTertiary} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  avatarRow: { flexDirection: "row", alignItems: "center", marginBottom: Spacing.xxl },
  avatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
  },
  avatarText: { fontSize: FontSize.xl, fontWeight: "700", color: Colors.textOnPrimary },
  nameCol: { marginLeft: Spacing.lg },
  name: { fontSize: FontSize.lg, fontWeight: "600", color: Colors.text },
  org: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.lg, marginBottom: Spacing.md,
  },
  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: Spacing.sm },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, marginLeft: Spacing.md, width: 80 },
  infoValue: { fontSize: FontSize.sm, color: Colors.text, flex: 1 },
  menuRow: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  menuText: { fontSize: FontSize.md, color: Colors.text, flex: 1 },
  pwInput: {
    height: 44, borderWidth: 0.5, borderColor: Colors.border,
    borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.lg,
    fontSize: FontSize.sm, color: Colors.text, marginBottom: Spacing.sm,
  },
  pwButton: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.sm,
    height: 40, justifyContent: "center", alignItems: "center",
  },
  pwButtonText: { color: Colors.textOnPrimary, fontSize: FontSize.sm, fontWeight: "600" },
});

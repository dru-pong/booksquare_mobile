import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { booksAPI } from "../../api";

export default function SessionFormScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !startDate.trim() || !endDate.trim()) {
      return Alert.alert("Required", "Name, start date, and end date are required.");
    }
    setLoading(true);
    try {
      await booksAPI.sessions.create({ name: name.trim(), start_date: startDate, end_date: endDate, notes, is_active: true });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.name?.[0] || "Could not create session.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>New pricing session</Text>
      <Field label="Name *" value={name} onChangeText={setName} placeholder="e.g. 2026 Term 2" />
      <Field label="Start date *" value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" />
      <Field label="End date *" value={endDate} onChangeText={setEndDate} placeholder="YYYY-MM-DD" />
      <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional notes..." multiline />
      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Create session</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

function Field({ label, ...props }: { label: string } & any) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.fieldInput, props.multiline && { height: 70, textAlignVertical: "top" }]} placeholderTextColor={Colors.textTertiary} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text, marginBottom: Spacing.xl },
  field: { marginBottom: Spacing.lg },
  fieldLabel: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.textSecondary, marginBottom: Spacing.xs },
  fieldInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.lg, height: 48, fontSize: FontSize.md, color: Colors.text,
  },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.lg },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

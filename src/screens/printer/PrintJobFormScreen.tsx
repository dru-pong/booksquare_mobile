import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { printerAPI } from "../../api";

export default function PrintJobFormScreen({ route, navigation }: any) {
  const { printerId } = route.params;
  const [description, setDescription] = useState("");
  const [quotedAmount, setQuotedAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!description.trim()) return Alert.alert("Required", "Describe the print job.");
    if (!quotedAmount.trim()) return Alert.alert("Required", "Enter the quoted amount.");
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await printerAPI.jobs.create({
        printer: printerId,
        description: description.trim(),
        quoted_amount: parseFloat(quotedAmount).toFixed(2),
        job_date: today,
        notes: notes.trim(),
      });
      navigation.goBack();
    } catch {
      Alert.alert("Error", "Could not create print job.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>New print job</Text>
      <Text style={styles.subtitle}>What's being printed and the quoted cost</Text>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Description *</Text>
        <TextInput
          style={[styles.fieldInput, { height: 70, textAlignVertical: "top", paddingTop: Spacing.md }]}
          value={description}
          onChangeText={setDescription}
          placeholder="e.g. 1000x Shishijee Kpakpa 6"
          placeholderTextColor={Colors.textTertiary}
          multiline
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Quoted amount (GH₵) *</Text>
        <TextInput
          style={styles.fieldInput}
          value={quotedAmount}
          onChangeText={setQuotedAmount}
          placeholder="5000.00"
          placeholderTextColor={Colors.textTertiary}
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Notes</Text>
        <TextInput
          style={[styles.fieldInput, { height: 70, textAlignVertical: "top", paddingTop: Spacing.md }]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Optional"
          placeholderTextColor={Colors.textTertiary}
          multiline
        />
      </View>

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Create job</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xl },
  field: { marginBottom: Spacing.lg },
  fieldLabel: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.textSecondary, marginBottom: Spacing.xs },
  fieldInput: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.lg, height: 48, fontSize: FontSize.md, color: Colors.text },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.lg },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

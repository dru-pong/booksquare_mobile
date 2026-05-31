import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { cashbookAPI } from "../../api";

export default function CashbookFormScreen({ navigation }: any) {
  const [debtorName, setDebtorName] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!debtorName.trim() || !amount.trim()) {
      return Alert.alert("Required", "Name and amount are required.");
    }
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await cashbookAPI.create({
        debtor_name: debtorName.trim(),
        amount: parseFloat(amount).toFixed(2),
        description,
        date_recorded: today,
      });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", "Could not save entry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Record a debt</Text>
      <Text style={styles.subtitle}>Who owes you money?</Text>

      <Field label="Name *" value={debtorName} onChangeText={setDebtorName} placeholder="e.g. Charles" />
      <Field label="Amount (GH₵) *" value={amount} onChangeText={setAmount} placeholder="2000.00" keyboardType="decimal-pad" />
      <Field label="What for?" value={description} onChangeText={setDescription} placeholder="e.g. Book order Term 1" multiline />

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Record debt</Text>}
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
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xl },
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

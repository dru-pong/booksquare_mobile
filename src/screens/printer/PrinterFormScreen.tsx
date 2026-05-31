import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { printerAPI } from "../../api";

export default function PrinterFormScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert("Required", "Printer name is required.");
    setLoading(true);
    try {
      await printerAPI.printers.create({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        notes: notes.trim(),
      });
      navigation.goBack();
    } catch (err: any) {
      const msg = err?.response?.data?.name?.[0] || "Could not save printer.";
      Alert.alert("Error", String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Add printer</Text>
      <Text style={styles.subtitle}>A printing supplier you work with</Text>

      <Field label="Name *" value={name} onChangeText={setName} placeholder="e.g. Robert A. D. Quarcoo" />
      <Field label="Phone" value={phone} onChangeText={setPhone} placeholder="0249215773" keyboardType="phone-pad" />
      <Field label="Address" value={address} onChangeText={setAddress} placeholder="e.g. Mamprobi, Accra" multiline />
      <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" multiline />

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Save printer</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

function Field({ label, ...props }: { label: string } & any) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.fieldInput, props.multiline && { height: 70, textAlignVertical: "top", paddingTop: Spacing.md }]} placeholderTextColor={Colors.textTertiary} {...props} />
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
  fieldInput: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.lg, height: 48, fontSize: FontSize.md, color: Colors.text },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.lg },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

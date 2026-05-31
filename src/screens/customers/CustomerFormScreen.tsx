import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { customersAPI } from "../../api";
import type { Customer } from "../../types";

export default function CustomerFormScreen({ route, navigation }: any) {
  const existing: Customer | undefined = route.params?.customer;
  const isEdit = !!existing;

  const [name, setName] = useState(existing?.name || "");
  const [phone, setPhone] = useState(existing?.phone || "");
  const [email, setEmail] = useState(existing?.email || "");
  const [address, setAddress] = useState(existing?.address || "");
  const [notes, setNotes] = useState(existing?.notes || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert("Required", "Customer name is required.");
    setLoading(true);
    try {
      const payload = { name: name.trim(), phone, email, address, notes };
      if (isEdit) {
        await customersAPI.update(existing!.id, payload);
      } else {
        await customersAPI.create(payload);
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.name?.[0] || "Could not save customer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{isEdit ? "Edit customer" : "New customer"}</Text>
      <Field label="Name *" value={name} onChangeText={setName} placeholder="e.g. Charles Mensah" />
      <Field label="Phone" value={phone} onChangeText={setPhone} placeholder="0241234567" keyboardType="phone-pad" />
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="charles@email.com" keyboardType="email-address" autoCapitalize="none" />
      <Field label="Address" value={address} onChangeText={setAddress} placeholder="Accra, Ghana" multiline />
      <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Any notes..." multiline />

      <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>{isEdit ? "Save changes" : "Add customer"}</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

function Field({ label, ...props }: { label: string } & any) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.fieldInput, props.multiline && styles.multiline]} placeholderTextColor={Colors.textTertiary} {...props} />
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
  multiline: { height: 80, paddingTop: Spacing.md, textAlignVertical: "top" },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.lg },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

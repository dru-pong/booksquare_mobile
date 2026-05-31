import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { booksAPI } from "../../api";
import type { BookPrice } from "../../types";

export default function BookPriceFormScreen({ route, navigation }: any) {
  const existing: BookPrice | undefined = route.params?.bookPrice;
  const sessionId: number = route.params.sessionId;
  const isEdit = !!existing;

  const [title, setTitle] = useState(existing?.title || "");
  const [price, setPrice] = useState(existing?.price || "");
  const [sku, setSku] = useState(existing?.sku || "");
  const [description, setDescription] = useState(existing?.description || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !price.trim()) return Alert.alert("Required", "Title and price are required.");
    setLoading(true);
    try {
      const payload = { title: title.trim(), price, sku, description, session: sessionId, is_active: true };
      if (isEdit) {
        await booksAPI.prices.update(existing!.id, payload);
      } else {
        await booksAPI.prices.create(payload);
      }
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.title?.[0] || "Could not save.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{isEdit ? "Edit book price" : "Add book price"}</Text>
      <Field label="Book title *" value={title} onChangeText={setTitle} placeholder="e.g. Mathematics Textbook Gr7" />
      <Field label="Price (GH₵) *" value={price} onChangeText={setPrice} placeholder="35.00" keyboardType="decimal-pad" />
      <Field label="SKU (optional)" value={sku} onChangeText={setSku} placeholder="MATH-GR7" autoCapitalize="characters" />
      <Field label="Description" value={description} onChangeText={setDescription} placeholder="Optional..." multiline />
      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>{isEdit ? "Save changes" : "Add book"}</Text>}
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

import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { customersAPI, booksAPI, ordersAPI } from "../../api";
import { formatCurrency } from "../../utils";
import type { Customer, BookPrice } from "../../types";

interface Line { book: BookPrice; quantity: string; }

export default function CreateOrderScreen({ navigation }: any) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [books, setBooks] = useState<BookPrice[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerPicker, setShowCustomerPicker] = useState(true);
  const [lines, setLines] = useState<Line[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [cRes, bRes] = await Promise.all([
          customersAPI.list(),
          booksAPI.prices.list({ is_active: "true" }),
        ]);
        setCustomers(cRes.data.results || cRes.data);
        setBooks(bRes.data.results || bRes.data);
      } catch {}
      setLoadingData(false);
    })();
  }, []);

  const addBook = (book: BookPrice) => {
    if (lines.find((l) => l.book.id === book.id)) return;
    setLines([...lines, { book, quantity: "1" }]);
  };

  const setQty = (bookId: number, quantity: string) =>
    setLines(lines.map((l) => (l.book.id === bookId ? { ...l, quantity } : l)));

  const removeLine = (bookId: number) =>
    setLines(lines.filter((l) => l.book.id !== bookId));

  const total = lines.reduce(
    (s, l) => s + parseFloat(l.book.price) * (parseInt(l.quantity, 10) || 0),
    0
  );

  const handleSave = async () => {
    if (!selectedCustomer) return Alert.alert("Required", "Select a customer.");
    if (lines.length === 0) return Alert.alert("Required", "Add at least one book.");
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await ordersAPI.create({
        customer: selectedCustomer.id,
        order_date: today,
        notes,
        line_items: lines.map((l) => ({
          book_price_id: l.book.id,
          quantity: parseInt(l.quantity, 10) || 1,
        })),
      });
      navigation.goBack();
    } catch {
      Alert.alert("Error", "Could not create order.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  const availableBooks = books.filter((b) => !lines.find((l) => l.book.id === b.id));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Customer */}
      <Text style={styles.label}>Customer</Text>
      {showCustomerPicker || !selectedCustomer ? (
        <View style={styles.pickerCard}>
          {customers.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.pickRow, selectedCustomer?.id === c.id && styles.pickRowActive]}
              onPress={() => { setSelectedCustomer(c); setShowCustomerPicker(false); }}
            >
              <Text style={styles.pickName}>{c.name}</Text>
              {selectedCustomer?.id === c.id && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <TouchableOpacity style={styles.selected} onPress={() => setShowCustomerPicker(true)}>
          <Text style={styles.selectedName}>{selectedCustomer.name}</Text>
          <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* Lines */}
      <Text style={[styles.label, { marginTop: Spacing.xl }]}>Books ordered</Text>
      {lines.map((l) => (
        <View key={l.book.id} style={styles.lineRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.lineTitle} numberOfLines={1}>{l.book.title}</Text>
            <Text style={styles.linePrice}>{formatCurrency(l.book.price)} each</Text>
          </View>
          <TextInput
            style={styles.qtyInput}
            value={l.quantity}
            onChangeText={(t) => setQty(l.book.id, t.replace(/[^0-9]/g, ""))}
            keyboardType="number-pad"
            placeholder="1"
            placeholderTextColor={Colors.textTertiary}
          />
          <TouchableOpacity onPress={() => removeLine(l.book.id)} style={styles.removeBtn}>
            <Ionicons name="close-circle" size={22} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      ))}

      {/* Add book */}
      {availableBooks.length > 0 && (
        <View style={styles.addCard}>
          <Text style={styles.addHint}>Tap to add:</Text>
          <View style={styles.chipWrap}>
            {availableBooks.map((b) => (
              <TouchableOpacity key={b.id} style={styles.chip} onPress={() => addBook(b)}>
                <Ionicons name="add" size={14} color={Colors.primary} />
                <Text style={styles.chipText} numberOfLines={1}>{b.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Notes */}
      <Text style={[styles.label, { marginTop: Spacing.xl }]}>Notes</Text>
      <TextInput
        style={[styles.fieldInput, { height: 70, textAlignVertical: "top" }]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Optional"
        placeholderTextColor={Colors.textTertiary}
        multiline
      />

      {/* Total */}
      {lines.length > 0 && (
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>Order total</Text>
          <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
        </View>
      )}

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Create order</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  label: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.textSecondary, marginBottom: Spacing.sm },
  pickerCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border },
  pickRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight },
  pickRowActive: { backgroundColor: Colors.primary + "08" },
  pickName: { fontSize: FontSize.md, color: Colors.text },
  selected: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.lg, height: 48 },
  selectedName: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  lineRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginBottom: Spacing.sm },
  lineTitle: { fontSize: FontSize.md, color: Colors.text, fontWeight: "500" },
  linePrice: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  qtyInput: { width: 54, height: 40, borderRadius: BorderRadius.sm, borderWidth: 0.5, borderColor: Colors.border, textAlign: "center", fontSize: FontSize.md, color: Colors.text, backgroundColor: Colors.background },
  removeBtn: { padding: 2 },
  addCard: { marginTop: Spacing.sm },
  addHint: { fontSize: FontSize.xs, color: Colors.textTertiary, marginBottom: Spacing.sm },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  chip: { flexDirection: "row", alignItems: "center", gap: 2, backgroundColor: Colors.primary + "10", borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, maxWidth: "100%" },
  chipText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: "500" },
  fieldInput: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, fontSize: FontSize.md, color: Colors.text },
  totalBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: Colors.primary + "10", borderRadius: BorderRadius.md, padding: Spacing.lg, marginTop: Spacing.xl },
  totalLabel: { fontSize: FontSize.md, color: Colors.primary, fontWeight: "500" },
  totalValue: { fontSize: FontSize.lg, fontWeight: "700", color: Colors.primary },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.xl },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

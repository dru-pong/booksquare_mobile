import React, { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { customersAPI, booksAPI, invoicesAPI } from "../../api";
import { formatCurrency } from "../../utils";
import type { Customer, BookPrice } from "../../types";

interface LineItem {
  book_price_id?: number;
  book_title: string;
  unit_price: string;
  quantity: number;
}

export default function CreateInvoiceScreen({ navigation }: any) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [books, setBooks] = useState<BookPrice[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [notes, setNotes] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCustomerPicker, setShowCustomerPicker] = useState(true);

  useEffect(() => {
    (async () => {
      const [cRes, bRes] = await Promise.all([
        customersAPI.list(),
        booksAPI.prices.list({ is_active: "true" }),
      ]);
      setCustomers(cRes.data.results || cRes.data);
      setBooks(bRes.data.results || bRes.data);
    })();
  }, []);

  const addBook = (book: BookPrice) => {
    const existing = lineItems.find((li) => li.book_price_id === book.id);
    if (existing) {
      setLineItems(lineItems.map((li) =>
        li.book_price_id === book.id ? { ...li, quantity: li.quantity + 1 } : li
      ));
    } else {
      setLineItems([...lineItems, {
        book_price_id: book.id,
        book_title: book.title,
        unit_price: book.price,
        quantity: 1,
      }]);
    }
  };

  const removeItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const subtotal = lineItems.reduce((s, li) => s + parseFloat(li.unit_price) * li.quantity, 0);
  const discount = parseFloat(discountPercent) || 0;
  const discountAmount = subtotal * (discount / 100);
  const total = subtotal - discountAmount;

  const handleCreate = async () => {
    if (!selectedCustomer) return Alert.alert("Required", "Select a customer.");
    if (lineItems.length === 0) return Alert.alert("Required", "Add at least one item.");
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      await invoicesAPI.create({
        customer: selectedCustomer.id,
        issue_date: today,
        discount_percent: discount,
        notes,
        line_items: lineItems.map((li) => ({
          book_price_id: li.book_price_id,
          book_title: li.book_title,
          unit_price: li.unit_price,
          quantity: li.quantity,
        })),
      });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.detail || "Could not create invoice.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>New invoice</Text>

      {/* Customer picker */}
      {showCustomerPicker || !selectedCustomer ? (
        <>
          <Text style={styles.sectionTitle}>Select customer</Text>
          {customers.map((c) => (
            <TouchableOpacity key={c.id} style={[styles.pickRow, selectedCustomer?.id === c.id && styles.pickRowActive]}
              onPress={() => { setSelectedCustomer(c); setShowCustomerPicker(false); }}>
              <Text style={styles.pickText}>{c.name}</Text>
              {selectedCustomer?.id === c.id && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
            </TouchableOpacity>
          ))}
        </>
      ) : (
        <TouchableOpacity style={styles.selectedCustomer} onPress={() => setShowCustomerPicker(true)}>
          <Text style={styles.selectedLabel}>Customer:</Text>
          <Text style={styles.selectedName}>{selectedCustomer.name}</Text>
          <Ionicons name="chevron-down" size={16} color={Colors.textTertiary} />
        </TouchableOpacity>
      )}

      {/* Book picker */}
      <Text style={styles.sectionTitle}>Add books</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bookScroll}>
        {books.map((book) => (
          <TouchableOpacity key={book.id} style={styles.bookChip} onPress={() => addBook(book)}>
            <Text style={styles.bookTitle} numberOfLines={1}>{book.title}</Text>
            <Text style={styles.bookPrice}>{formatCurrency(book.price)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Line items */}
      {lineItems.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Items</Text>
          {lineItems.map((li, i) => (
            <View key={i} style={styles.lineRow}>
              <View style={styles.lineInfo}>
                <Text style={styles.lineTitle}>{li.book_title}</Text>
                <Text style={styles.lineSub}>{li.quantity} × {formatCurrency(li.unit_price)}</Text>
              </View>
              <Text style={styles.lineTotal}>{formatCurrency(parseFloat(li.unit_price) * li.quantity)}</Text>
              <TouchableOpacity onPress={() => removeItem(i)} style={styles.removeBtn}>
                <Ionicons name="close-circle" size={20} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          ))}
          <View style={styles.totalBar}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.totalBar}>
              <Text style={[styles.totalLabel, { color: Colors.success }]}>Discount ({discount}%)</Text>
              <Text style={[styles.totalValue, { color: Colors.success }]}>-{formatCurrency(discountAmount)}</Text>
            </View>
          )}
          <View style={styles.totalBar}>
            <Text style={[styles.totalLabel, { fontWeight: "700" }]}>Total</Text>
            <Text style={[styles.totalValue, { fontWeight: "700" }]}>{formatCurrency(total)}</Text>
          </View>
        </>
      )}

      {/* Discount */}
      {lineItems.length > 0 && (
        <View style={styles.discountRow}>
          <Text style={styles.discountLabel}>Discount %</Text>
          <TextInput
            style={styles.discountInput}
            value={discountPercent}
            onChangeText={setDiscountPercent}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={Colors.textTertiary}
          />
        </View>
      )}

      {/* Notes */}
      <TextInput style={styles.notesInput} placeholder="Notes (optional)" value={notes} onChangeText={setNotes} placeholderTextColor={Colors.textTertiary} multiline />

      <TouchableOpacity style={[styles.createBtn, loading && { opacity: 0.6 }]} onPress={handleCreate} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.createText}>Create invoice</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: 40 },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text, marginBottom: Spacing.xl },
  sectionTitle: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.md },
  pickRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md, backgroundColor: Colors.surface,
    borderWidth: 0.5, borderColor: Colors.border, marginBottom: Spacing.sm,
  },
  pickRowActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + "08" },
  pickText: { fontSize: FontSize.sm, color: Colors.text },
  selectedCustomer: {
    flexDirection: "row", alignItems: "center", gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border, padding: Spacing.lg, marginBottom: Spacing.sm,
  },
  selectedLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  selectedName: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text, flex: 1 },
  bookScroll: { marginBottom: Spacing.md },
  bookChip: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginRight: Spacing.sm, minWidth: 120,
  },
  bookTitle: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.text },
  bookPrice: { fontSize: FontSize.xs, color: Colors.primary, marginTop: 2 },
  lineRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.md, marginBottom: Spacing.sm,
  },
  lineInfo: { flex: 1 },
  lineTitle: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.text },
  lineSub: { fontSize: FontSize.xs, color: Colors.textTertiary },
  lineTotal: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.text, marginRight: Spacing.sm },
  removeBtn: { padding: 4 },
  totalBar: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border, marginTop: Spacing.sm,
  },
  totalLabel: { fontSize: FontSize.md, fontWeight: "600", color: Colors.text },
  totalValue: { fontSize: FontSize.md, fontWeight: "700", color: Colors.primary },
  notesInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    padding: Spacing.lg, height: 60, fontSize: FontSize.sm, color: Colors.text,
    marginTop: Spacing.lg, textAlignVertical: "top",
  },
  discountRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginTop: Spacing.lg, paddingHorizontal: Spacing.sm,
  },
  discountLabel: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.textSecondary },
  discountInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 0.5, borderColor: Colors.border,
    paddingHorizontal: Spacing.lg, height: 42, width: 80,
    fontSize: FontSize.md, fontWeight: "600", color: Colors.text, textAlign: "center",
  },
  createBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.xl,
  },
  createText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

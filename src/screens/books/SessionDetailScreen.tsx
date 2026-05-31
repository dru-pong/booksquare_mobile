import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { booksAPI } from "../../api";
import { formatCurrency, formatDate } from "../../utils";
import { EmptyState } from "../../components";
import type { PricingSession, BookPrice } from "../../types";

export default function SessionDetailScreen({ route, navigation }: any) {
  const { sessionId } = route.params;
  const [session, setSession] = useState<PricingSession | null>(null);
  const [books, setBooks] = useState<BookPrice[]>([]);

  const load = async () => {
    const { data } = await booksAPI.sessions.get(sessionId);
    setSession(data);
    setBooks(data.book_prices || []);
  };

  useEffect(() => { load(); }, [sessionId]);
  useEffect(() => { const u = navigation.addListener("focus", load); return u; }, [navigation]);

  const renderBook = ({ item }: { item: BookPrice }) => (
    <TouchableOpacity
      style={styles.bookRow}
      onPress={() => navigation.navigate("BookPriceForm", { bookPrice: item, sessionId })}
    >
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        {item.sku ? <Text style={styles.bookSku}>SKU: {item.sku}</Text> : null}
      </View>
      <Text style={styles.bookPrice}>{formatCurrency(item.price)}</Text>
      <Ionicons name="create-outline" size={16} color={Colors.textTertiary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {session && (
        <View style={styles.header}>
          <Text style={styles.sessionName}>{session.name}</Text>
          <Text style={styles.sessionDates}>{formatDate(session.start_date)} → {formatDate(session.end_date)}</Text>
          {session.is_active && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeText}>Active</Text>
            </View>
          )}
        </View>
      )}
      <FlatList
        data={books}
        keyExtractor={(b) => String(b.id)}
        renderItem={renderBook}
        ListEmptyComponent={<EmptyState icon="book-outline" title="No books in this session" subtitle="Tap + to add a book price" />}
        contentContainerStyle={books.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("BookPriceForm", { sessionId })}
      >
        <Ionicons name="add" size={28} color={Colors.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    padding: Spacing.xl, backgroundColor: Colors.surface,
    borderBottomWidth: 0.5, borderBottomColor: Colors.border,
  },
  sessionName: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text },
  sessionDates: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  activeBadge: {
    alignSelf: "flex-start", marginTop: Spacing.sm,
    backgroundColor: Colors.success + "20", paddingHorizontal: Spacing.sm, paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  activeText: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.success },
  bookRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight,
  },
  bookInfo: { flex: 1 },
  bookTitle: { fontSize: FontSize.md, fontWeight: "500", color: Colors.text },
  bookSku: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  bookPrice: { fontSize: FontSize.md, fontWeight: "700", color: Colors.primary, marginRight: Spacing.md },
  fab: {
    position: "absolute", right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary,
    justifyContent: "center", alignItems: "center",
    elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4,
  },
});

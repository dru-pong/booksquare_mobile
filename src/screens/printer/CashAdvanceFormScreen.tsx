import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Spacing, BorderRadius } from "../../constants/theme";
import { printerAPI } from "../../api";
import { formatCurrency } from "../../utils";
import type { PrintJob } from "../../types";

export default function CashAdvanceFormScreen({ route, navigation }: any) {
  const { printerId, printJobId } = route.params;
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [jobs, setJobs] = useState<PrintJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<number | null>(printJobId ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await printerAPI.jobs.list({ printer: String(printerId) });
        const list: PrintJob[] = data.results || data;
        // Only jobs that aren't settled/cancelled make sense to link.
        setJobs(list.filter((j) => j.status !== "settled" && j.status !== "cancelled"));
      } catch {}
    })();
  }, [printerId]);

  const handleSave = async () => {
    if (!amount.trim()) return Alert.alert("Required", "Enter the amount.");
    if (!purpose.trim()) return Alert.alert("Required", "What's the money for?");
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const payload: Record<string, unknown> = {
        printer: printerId,
        amount: parseFloat(amount).toFixed(2),
        purpose: purpose.trim(),
        advance_date: today,
      };
      if (selectedJob) payload.print_job = selectedJob;
      await printerAPI.advances.create(payload);
      navigation.goBack();
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.response?.data?.[0] || "Could not record advance.";
      Alert.alert("Error", String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Record cash advance</Text>
      <Text style={styles.subtitle}>Money given to the printer</Text>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Amount (GH₵) *</Text>
        <TextInput
          style={styles.fieldInput}
          value={amount}
          onChangeText={setAmount}
          placeholder="800.00"
          placeholderTextColor={Colors.textTertiary}
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>What for? *</Text>
        <TextInput
          style={[styles.fieldInput, { height: 70, textAlignVertical: "top", paddingTop: Spacing.md }]}
          value={purpose}
          onChangeText={setPurpose}
          placeholder="e.g. Paper for Kpakpa 6 printing"
          placeholderTextColor={Colors.textTertiary}
          multiline
        />
      </View>

      {/* Job link (optional) */}
      <Text style={styles.fieldLabel}>Link to a job (optional)</Text>
      <View style={styles.jobPicker}>
        <TouchableOpacity
          style={[styles.jobOption, selectedJob === null && styles.jobOptionActive]}
          onPress={() => setSelectedJob(null)}
        >
          <Text style={[styles.jobOptionText, selectedJob === null && styles.jobOptionTextActive]}>
            Floating (no job)
          </Text>
          {selectedJob === null && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
        </TouchableOpacity>
        {jobs.map((j) => (
          <TouchableOpacity
            key={j.id}
            style={[styles.jobOption, selectedJob === j.id && styles.jobOptionActive]}
            onPress={() => setSelectedJob(j.id)}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.jobOptionText, selectedJob === j.id && styles.jobOptionTextActive]}>
                {j.job_number}
              </Text>
              <Text style={styles.jobOptionMeta} numberOfLines={1}>
                {j.description} · net {formatCurrency(j.net_owed)}
              </Text>
            </View>
            {selectedJob === j.id && <Ionicons name="checkmark" size={18} color={Colors.primary} />}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color={Colors.textOnPrimary} /> : <Text style={styles.buttonText}>Record advance</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  title: { fontSize: FontSize.xl, fontWeight: "600", color: Colors.text },
  subtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xl },
  field: { marginBottom: Spacing.lg },
  fieldLabel: { fontSize: FontSize.sm, fontWeight: "500", color: Colors.textSecondary, marginBottom: Spacing.xs },
  fieldInput: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, paddingHorizontal: Spacing.lg, height: 48, fontSize: FontSize.md, color: Colors.text },
  jobPicker: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 0.5, borderColor: Colors.border, marginBottom: Spacing.lg },
  jobOption: { flexDirection: "row", alignItems: "center", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 0.5, borderBottomColor: Colors.borderLight },
  jobOptionActive: { backgroundColor: Colors.primary + "08" },
  jobOptionText: { fontSize: FontSize.md, color: Colors.text, fontWeight: "500" },
  jobOptionTextActive: { color: Colors.primary },
  jobOptionMeta: { fontSize: FontSize.xs, color: Colors.textTertiary, marginTop: 2 },
  button: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, height: 52, justifyContent: "center", alignItems: "center", marginTop: Spacing.sm },
  buttonText: { color: Colors.textOnPrimary, fontSize: FontSize.md, fontWeight: "600" },
});

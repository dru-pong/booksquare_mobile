import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { apiClient } from "../api";

/**
 * Download a PDF from the API and open the native share sheet.
 * Works on iOS and Android — she can share to WhatsApp, email, etc.
 */
export async function sharePdf(endpoint: string, filename: string): Promise<void> {
  const response = await apiClient.get(endpoint, { responseType: "arraybuffer" });

  // Write to temp file
  const fileUri = FileSystem.cacheDirectory + filename;
  const base64 = btoa(
    new Uint8Array(response.data).reduce((data, byte) => data + String.fromCharCode(byte), "")
  );
  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // Open share sheet
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "application/pdf",
      dialogTitle: filename,
    });
  }
}

export async function shareInvoicePdf(invoiceId: number, invoiceNumber: string) {
  await sharePdf(`/invoices/${invoiceId}/pdf/?download=true`, `${invoiceNumber}.pdf`);
}

export async function shareReceiptPdf(paymentId: number, receiptNumber: string) {
  await sharePdf(`/payments/${paymentId}/receipt-pdf/?download=true`, `${receiptNumber}.pdf`);
}

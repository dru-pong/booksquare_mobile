export * from "./theme";

/** API base URL — change to your server's IP for device testing */
export const API_BASE_URL = "http://localhost:8000/api";

/** Currency */
export const CURRENCY_CODE = "GHS";
export const CURRENCY_SYMBOL = "GH₵";

/** Invoice status labels */
export const INVOICE_STATUS_LABELS: Record<string, string> = {
  unpaid: "Unpaid",
  partial: "Partial",
  paid: "Paid",
  cancelled: "Cancelled",
};

/** Payment method labels */
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  momo: "Mobile Money",
  bank: "Bank Transfer",
  other: "Other",
};

/** Order status labels */
export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  partial: "Partial",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
};

/** Print job status labels */
export const PRINT_JOB_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  settled: "Settled",
  cancelled: "Cancelled",
};

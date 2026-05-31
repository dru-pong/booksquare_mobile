/**
 * BookSquare — API Endpoint Definitions
 *
 * Organized by Django app. Each function returns the axios promise.
 * Actual API calls happen through the authenticated apiClient.
 */

import apiClient from "./client";

// ── Auth ──
export const authAPI = {
  login: (username: string, password: string) =>
    apiClient.post("/auth/login/", { username, password }),

  register: (data: {
    username: string;
    password: string;
    email?: string;
    phone?: string;
    org_name?: string;
    org_slug?: string;
  }) => apiClient.post("/auth/register/", data),

  logout: () => apiClient.post("/auth/logout/"),

  logoutAll: () => apiClient.post("/auth/logout-all/"),

  getUser: () => apiClient.get("/auth/user/"),

  updateUser: (data: Record<string, string>) =>
    apiClient.patch("/auth/user/", data),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.post("/auth/change-password/", {
      current_password: currentPassword,
      new_password: newPassword,
    }),
};

// ── Customers ──
export const customersAPI = {
  list: (params?: Record<string, string>) =>
    apiClient.get("/customers/", { params }),

  get: (id: number) => apiClient.get(`/customers/${id}/`),

  create: (data: Record<string, unknown>) =>
    apiClient.post("/customers/", data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.patch(`/customers/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/customers/${id}/`),
};

// ── Books ──
export const booksAPI = {
  sessions: {
    list: (params?: Record<string, string>) =>
      apiClient.get("/books/sessions/", { params }),
    get: (id: number) => apiClient.get(`/books/sessions/${id}/`),
    create: (data: Record<string, unknown>) =>
      apiClient.post("/books/sessions/", data),
    update: (id: number, data: Record<string, unknown>) =>
      apiClient.patch(`/books/sessions/${id}/`, data),
  },
  prices: {
    list: (params?: Record<string, string>) =>
      apiClient.get("/books/prices/", { params }),
    get: (id: number) => apiClient.get(`/books/prices/${id}/`),
    create: (data: Record<string, unknown>) =>
      apiClient.post("/books/prices/", data),
    update: (id: number, data: Record<string, unknown>) =>
      apiClient.patch(`/books/prices/${id}/`, data),
  },
};

// ── Invoices ──
export const invoicesAPI = {
  list: (params?: Record<string, string>) =>
    apiClient.get("/invoices/", { params }),

  get: (id: number) => apiClient.get(`/invoices/${id}/`),

  create: (data: Record<string, unknown>) =>
    apiClient.post("/invoices/", data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.patch(`/invoices/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/invoices/${id}/`),

  getPayments: (id: number) => apiClient.get(`/invoices/${id}/payments/`),

  getPdf: (id: number) =>
    apiClient.get(`/invoices/${id}/pdf/?download=true`, {
      responseType: "arraybuffer",
    }),
};

// ── Payments ──
export const paymentsAPI = {
  list: (params?: Record<string, string>) =>
    apiClient.get("/payments/", { params }),

  get: (id: number) => apiClient.get(`/payments/${id}/`),

  create: (data: Record<string, unknown>) =>
    apiClient.post("/payments/", data),

  getReceiptPdf: (id: number) =>
    apiClient.get(`/payments/${id}/receipt-pdf/?download=true`, {
      responseType: "arraybuffer",
    }),

  receipts: {
    list: () => apiClient.get("/payments/receipts/"),
    get: (id: number) => apiClient.get(`/payments/receipts/${id}/`),
  },
};

// ── Cashbook ──
export const cashbookAPI = {
  list: (params?: Record<string, string>) =>
    apiClient.get("/cashbook/", { params }),

  get: (id: number) => apiClient.get(`/cashbook/${id}/`),

  create: (data: Record<string, unknown>) =>
    apiClient.post("/cashbook/", data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.patch(`/cashbook/${id}/`, data),

  delete: (id: number) => apiClient.delete(`/cashbook/${id}/`),

  settle: (id: number) => apiClient.post(`/cashbook/${id}/settle/`),
};

// ── Reports ──
export const reportsAPI = {
  outstanding: (params?: Record<string, string>) =>
    apiClient.get("/reports/outstanding/", { params }),

  payments: (params?: Record<string, string>) =>
    apiClient.get("/reports/payments/", { params }),

  customerStatement: (customerId: number, params?: Record<string, string>) =>
    apiClient.get(`/reports/customers/${customerId}/statement/`, { params }),

  invoices: (params?: Record<string, string>) =>
    apiClient.get("/reports/invoices/", { params }),

  cashbook: (params?: Record<string, string>) =>
    apiClient.get("/reports/cashbook/", { params }),
};

// ── Orders & deliveries ──
export const ordersAPI = {
  list: (params?: Record<string, string>) =>
    apiClient.get("/orders/", { params }),

  get: (id: number) => apiClient.get(`/orders/${id}/`),

  create: (data: Record<string, unknown>) =>
    apiClient.post("/orders/", data),

  update: (id: number, data: Record<string, unknown>) =>
    apiClient.patch(`/orders/${id}/`, data),

  cancel: (id: number) => apiClient.delete(`/orders/${id}/`),

  deliver: (id: number, data: Record<string, unknown>) =>
    apiClient.post(`/orders/${id}/deliver/`, data),

  deliveries: (id: number) => apiClient.get(`/orders/${id}/deliveries/`),

  remaining: (id: number) => apiClient.get(`/orders/${id}/remaining/`),
};

export const deliveriesAPI = {
  list: (params?: Record<string, string>) =>
    apiClient.get("/deliveries/", { params }),

  get: (id: number) => apiClient.get(`/deliveries/${id}/`),
};

// ── Printer (cash advances & print jobs) ──
export const printerAPI = {
  printers: {
    list: (params?: Record<string, string>) =>
      apiClient.get("/printer/printers/", { params }),
    get: (id: number) => apiClient.get(`/printer/printers/${id}/`),
    create: (data: Record<string, unknown>) =>
      apiClient.post("/printer/printers/", data),
    update: (id: number, data: Record<string, unknown>) =>
      apiClient.patch(`/printer/printers/${id}/`, data),
    delete: (id: number) => apiClient.delete(`/printer/printers/${id}/`),
    summary: (id: number) => apiClient.get(`/printer/printers/${id}/summary/`),
  },
  jobs: {
    list: (params?: Record<string, string>) =>
      apiClient.get("/printer/jobs/", { params }),
    get: (id: number) => apiClient.get(`/printer/jobs/${id}/`),
    create: (data: Record<string, unknown>) =>
      apiClient.post("/printer/jobs/", data),
    update: (id: number, data: Record<string, unknown>) =>
      apiClient.patch(`/printer/jobs/${id}/`, data),
    settle: (id: number) => apiClient.post(`/printer/jobs/${id}/settle/`),
    reconciliation: (id: number) =>
      apiClient.get(`/printer/jobs/${id}/reconciliation/`),
  },
  advances: {
    list: (params?: Record<string, string>) =>
      apiClient.get("/printer/advances/", { params }),
    get: (id: number) => apiClient.get(`/printer/advances/${id}/`),
    create: (data: Record<string, unknown>) =>
      apiClient.post("/printer/advances/", data),
    delete: (id: number) => apiClient.delete(`/printer/advances/${id}/`),
  },
};

// ── Sync ──
export const syncAPI = {
  sync: (lastPulledAt: number | null, changes?: Record<string, unknown>) =>
    apiClient.post("/sync/", {
      last_pulled_at: lastPulledAt ?? 0,
      changes: changes ?? {},
    }),
};

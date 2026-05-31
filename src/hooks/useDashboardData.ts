import { useState, useEffect, useCallback } from "react";
import { reportsAPI, customersAPI, paymentsAPI } from "../api";

interface DashboardData {
  // Stat cards
  totalOutstanding: string;
  paymentsThisMonth: string;
  activeCustomers: number;
  invoicesIssued: number;

  // Donut chart — invoice status counts
  statusBreakdown: { status: string; count: number; color: string }[];

  // Bar chart — monthly revenue (last 6 months)
  monthlyRevenue: { month: string; amount: number }[];

  // Recent activity
  recentPayments: {
    id: number;
    invoice_number: string;
    customer_name: string;
    amount: string;
    method: string;
    payment_date: string;
  }[];
}

const INITIAL: DashboardData = {
  totalOutstanding: "0.00",
  paymentsThisMonth: "0.00",
  activeCustomers: 0,
  invoicesIssued: 0,
  statusBreakdown: [],
  monthlyRevenue: [],
  recentPayments: [],
};

export default function useDashboardData() {
  const [data, setData] = useState<DashboardData>(INITIAL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Parallel fetches
      const [outstandingRes, paymentsRes, customersRes, invoicesRes] = await Promise.all([
        reportsAPI.outstanding(),
        reportsAPI.payments({ from: getMonthStart(0), to: getToday() }),
        customersAPI.list({ is_active: "true" }),
        reportsAPI.invoices({ from: getMonthsAgo(6), to: getToday() }),
      ]);

      const outstanding = outstandingRes.data;
      const payments = paymentsRes.data;
      const customers = customersRes.data;
      const invoices = invoicesRes.data;

      // Status breakdown from invoices report
      const statusMap = invoices.by_status || {};
      const statusBreakdown = [
        { status: "paid", count: statusMap.paid || 0, color: "#27AE60" },
        { status: "partial", count: statusMap.partial || 0, color: "#F39C12" },
        { status: "unpaid", count: statusMap.unpaid || 0, color: "#E74C3C" },
        { status: "cancelled", count: statusMap.cancelled || 0, color: "#95A5A6" },
      ].filter((s) => s.count > 0);

      // Monthly revenue — group payments by month
      const monthlyMap: Record<string, number> = {};
      for (let i = 5; i >= 0; i--) {
        const key = getMonthKey(i);
        monthlyMap[key] = 0;
      }
      (payments.payments || []).forEach((p: any) => {
        const key = p.payment_date?.substring(0, 7); // "2026-05"
        if (key && monthlyMap[key] !== undefined) {
          monthlyMap[key] += parseFloat(p.amount) || 0;
        }
      });
      const monthlyRevenue = Object.entries(monthlyMap).map(([month, amount]) => ({
        month: formatMonthLabel(month),
        amount: Math.round(amount),
      }));

      // Recent payments (last 5)
      const recent = (payments.payments || []).slice(0, 5);

      setData({
        totalOutstanding: outstanding.total_outstanding || "0.00",
        paymentsThisMonth: payments.total_received || "0.00",
        activeCustomers: customers.count || customers.results?.length || 0,
        invoicesIssued: invoices.count || 0,
        statusBreakdown,
        monthlyRevenue,
        recentPayments: recent,
      });
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}

// ── Date helpers ──
function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function getMonthStart(monthsAgo: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(1);
  return d.toISOString().split("T")[0];
}

function getMonthsAgo(n: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d.toISOString().split("T")[0];
}

function getMonthKey(monthsAgo: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  return d.toISOString().substring(0, 7);
}

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[parseInt(m, 10) - 1] || m;
}

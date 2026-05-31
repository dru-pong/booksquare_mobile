/**
 * Currency formatting — all amounts in GH₵ (Ghana Cedis).
 */

import { CURRENCY_SYMBOL } from "../constants";

/** Format a number or string as GH₵1,234.56 */
export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return `${CURRENCY_SYMBOL}0.00`;
  return `${CURRENCY_SYMBOL}${num.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Format compact: GH₵1.2k, GH₵3.4m */
export function formatCurrencyCompact(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return `${CURRENCY_SYMBOL}0`;
  if (num >= 1_000_000) return `${CURRENCY_SYMBOL}${(num / 1_000_000).toFixed(1)}m`;
  if (num >= 1_000) return `${CURRENCY_SYMBOL}${(num / 1_000).toFixed(1)}k`;
  return `${CURRENCY_SYMBOL}${num.toFixed(0)}`;
}

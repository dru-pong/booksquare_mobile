/**
 * Date formatting helpers.
 */

import { format, formatDistanceToNow, parseISO } from "date-fns";

/** "24 May 2026" */
export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "dd MMM yyyy");
}

/** "24/05/26" — compact */
export function formatDateShort(dateStr: string): string {
  return format(parseISO(dateStr), "dd/MM/yy");
}

/** "2 hours ago" */
export function formatRelative(dateStr: string): string {
  return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
}

/** "May 2026" */
export function formatMonth(dateStr: string): string {
  return format(parseISO(dateStr), "MMM yyyy");
}

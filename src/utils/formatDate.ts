import { format, formatDistanceToNow } from "date-fns";

export function toDateValue(input: unknown): Date | null {
  if (!input) return null;
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input;
  if (typeof input === "object" && input !== null && "toDate" in input) {
    const fn = (input as { toDate: () => Date }).toDate;
    if (typeof fn === "function") {
      const d = fn();
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }
  if (typeof input === "string" || typeof input === "number") {
    const d = new Date(input);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export function formatDateTime(date: Date | null | undefined): string {
  if (!date) return "Pending";
  return format(date, "dd MMM yyyy, hh:mm a");
}

export function formatShortDate(date: Date | null | undefined): string {
  if (!date) return "—";
  return format(date, "dd MMM yyyy");
}

export function formatRelativeTime(date: Date | null | undefined): string {
  if (!date) return "Just now";
  return formatDistanceToNow(date, { addSuffix: true });
}

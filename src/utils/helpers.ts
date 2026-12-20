import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ComplaintPriority, ComplaintStatus } from "@/types/complaint.types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getStatusColorClass(status: ComplaintStatus): string {
  switch (status) {
    case "Submitted":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Under Review":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Assigned":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "In Progress":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "Resolved":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Rejected":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-slate-100 text-slate-800 border-slate-200";
  }
}

export function getPriorityColorClass(priority: ComplaintPriority): string {
  switch (priority) {
    case "Low":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "Medium":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "High":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Critical":
      return "bg-red-100 text-red-800 border-red-200";
  }
}

export function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export function extractFirebaseErrorMessage(
  error: unknown,
  fallback = "Operation failed"
): string {
  if (error instanceof Error) {
    const raw = error.message;
    if (raw.includes("auth/invalid-credential") || raw.includes("auth/wrong-password")) {
      return "Invalid email or password.";
    }
    if (raw.includes("auth/email-already-in-use")) {
      return "An account with this email already exists.";
    }
    if (raw.includes("auth/api-key-not-valid")) {
      return "Firebase API key in .env is missing or invalid. Add your Firebase Web App keys to .env and restart the server.";
    }
    if (raw.includes("auth/too-many-requests")) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (raw.includes("permission-denied")) {
      return "You do not have permission to perform this action.";
    }
    return raw.replace(/^Firebase:\s*/i, "").replace(/\s*\(auth\/[^)]+\)\.?/i, "");
  }
  return fallback;
}

export function getSlaTargetHours(priority: ComplaintPriority): number {
  switch (priority) {
    case "Critical":
      return 12;
    case "High":
      return 24;
    case "Medium":
      return 48;
    case "Low":
      return 72;
  }
}

export function getSlaInfo(params: {
  priority: ComplaintPriority;
  status: ComplaintStatus;
  createdAt: Date | null;
  resolvedAt?: Date | null;
}): { label: string; toneClass: string; breached: boolean } {
  const targetHours = getSlaTargetHours(params.priority);
  if (!params.createdAt) {
    return { label: `${targetHours}h SLA`, toneClass: "bg-slate-100 text-slate-700 border-slate-200", breached: false };
  }
  if (params.status === "Resolved") {
    const hrs = params.resolvedAt
      ? Math.max(1, Math.round((params.resolvedAt.getTime() - params.createdAt.getTime()) / (1000 * 60 * 60)))
      : 0;
    return {
      label: hrs > 0 ? `Resolved in ${hrs}h` : "Resolved",
      toneClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      breached: false,
    };
  }
  if (params.status === "Rejected") {
    return { label: "Closed", toneClass: "bg-slate-100 text-slate-600 border-slate-200", breached: false };
  }
  const elapsedHours = (Date.now() - params.createdAt.getTime()) / (1000 * 60 * 60);
  const remaining = Math.round(targetHours - elapsedHours);
  if (remaining < 0) {
    return {
      label: `SLA Overdue (${Math.abs(remaining)}h)`,
      toneClass: "bg-rose-50 text-rose-700 border-rose-200",
      breached: true,
    };
  }
  if (remaining <= 6) {
    return {
      label: `Due in ${remaining}h`,
      toneClass: "bg-amber-50 text-amber-800 border-amber-200",
      breached: false,
    };
  }
  return {
    label: `${remaining}h left (${targetHours}h SLA)`,
    toneClass: "bg-sky-50 text-sky-700 border-sky-200",
    breached: false,
  };
}

export function downloadCsvFile(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function assetUrl(path: string): string {
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, "")}`;
}

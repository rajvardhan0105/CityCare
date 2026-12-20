import type { Complaint, ComplaintPriority, ComplaintStatus } from "@/types/complaint.types";
import { DEFAULT_MAP_CENTER } from "@/utils/constants";

export const PRIORITY_PIN_COLORS: Record<ComplaintPriority, string> = {
  Critical: "#dc2626",
  High: "#ea580c",
  Medium: "#0284c7",
  Low: "#64748b",
};

export const STATUS_PIN_COLORS: Record<ComplaintStatus, string> = {
  Submitted: "#0284c7",
  "Under Review": "#d97706",
  Assigned: "#4f46e5",
  "In Progress": "#7c3aed",
  Resolved: "#059669",
  Rejected: "#e11d48",
};

export function getPriorityPinColor(priority: ComplaintPriority): string {
  return PRIORITY_PIN_COLORS[priority] ?? "#0284c7";
}

export function getStatusPinColor(status: ComplaintStatus): string {
  return STATUS_PIN_COLORS[status] ?? "#0284c7";
}

export function hasValidCoordinates(complaint: Pick<Complaint, "latitude" | "longitude">): boolean {
  return (
    Number.isFinite(complaint.latitude) &&
    Number.isFinite(complaint.longitude) &&
    complaint.latitude >= -90 &&
    complaint.latitude <= 90 &&
    complaint.longitude >= -180 &&
    complaint.longitude <= 180
  );
}

export function filterGeotaggedComplaints(complaints: Complaint[]): Complaint[] {
  return complaints.filter(hasValidCoordinates);
}

export function computeMapCenter(complaints: Complaint[]): [number, number] {
  const valid = filterGeotaggedComplaints(complaints);
  if (valid.length === 0) return DEFAULT_MAP_CENTER;
  const sum = valid.reduce(
    (acc, item) => ({ lat: acc.lat + item.latitude, lng: acc.lng + item.longitude }),
    { lat: 0, lng: 0 }
  );
  return [sum.lat / valid.length, sum.lng / valid.length];
}

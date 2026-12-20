import { z } from "zod";

export const COMPLAINT_CATEGORIES = [
  "Road Damage and Potholes",
  "Garbage Collection",
  "Water Supply",
  "Drainage and Sewage",
  "Streetlight Problems",
  "Sanitation",
  "Public Infrastructure",
  "Other Public Issues",
] as const;

export const COMPLAINT_STATUSES = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Rejected",
] as const;

export const COMPLAINT_PRIORITIES = ["Low", "Medium", "High", "Critical"] as const;

export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];
export type ComplaintPriority = (typeof COMPLAINT_PRIORITIES)[number];

export const STATUS_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  Submitted: ["Under Review", "Assigned", "Rejected"],
  "Under Review": ["Assigned", "In Progress", "Rejected"],
  Assigned: ["In Progress", "Under Review", "Rejected"],
  "In Progress": ["Resolved", "Rejected"],
  Resolved: [],
  Rejected: [],
};

export const createComplaintPayloadSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters.").max(120, "Title must be at most 120 characters."),
  description: z.string().trim().min(15, "Description must be at least 15 characters.").max(2000, "Description is too long."),
  category: z.enum(COMPLAINT_CATEGORIES),
  imageUrls: z.array(z.string().url()).max(5, "At most 5 images allowed.").default([]),
  location: z.string().trim().min(4, "Location is required.").max(200),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  priority: z.enum(COMPLAINT_PRIORITIES),
});

export const updateComplaintStatusPayloadSchema = z.object({
  complaintId: z.string().trim().min(3),
  newStatus: z.enum(COMPLAINT_STATUSES),
  departmentId: z.string().trim().nullable().optional(),
  assignedStaffId: z.string().trim().nullable().optional(),
  remarks: z.string().trim().min(3, "Remarks are required.").max(500),
});

export const manageUserAccountPayloadSchema = z
  .object({
    targetUid: z.string().trim().min(3),
    role: z.enum(["citizen", "admin"]).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => data.role !== undefined || data.isActive !== undefined, {
    message: "Provide at least role or isActive to update.",
  });

export function formatSequentialComplaintId(sequenceNumber: number, year = new Date().getFullYear()): string {
  const padded = String(Math.max(1, sequenceNumber)).padStart(4, "0");
  return `CC-${year}-${padded}`;
}

export function isValidStatusTransition(currentStatus: ComplaintStatus, nextStatus: ComplaintStatus): boolean {
  if (currentStatus === nextStatus) return true;
  return STATUS_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
}

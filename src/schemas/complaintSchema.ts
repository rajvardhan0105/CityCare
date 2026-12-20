import { z } from "zod";
import { COMPLAINT_CATEGORIES, COMPLAINT_PRIORITIES, COMPLAINT_STATUSES } from "@/utils/constants";

export const complaintSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120, "Title must be under 120 characters"),
  description: z.string().trim().min(20, "Please provide a detailed description (at least 20 characters)").max(2000, "Description must be under 2000 characters"),
  category: z.enum(COMPLAINT_CATEGORIES, { errorMap: () => ({ message: "Please select a valid category" }) }),
  priority: z.enum(COMPLAINT_PRIORITIES, { errorMap: () => ({ message: "Please select a priority level" }) }),
  location: z.string().trim().min(5, "Enter the street address or nearby landmark").max(200, "Location text must be under 200 characters"),
  latitude: z.number({ invalid_type_error: "Select a valid latitude on the map" }).min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90"),
  longitude: z.number({ invalid_type_error: "Select a valid longitude on the map" }).min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180"),
});

export const updateStatusSchema = z.object({
  newStatus: z.enum(COMPLAINT_STATUSES),
  departmentId: z.string().nullable().optional(),
  assignedStaffId: z.string().nullable().optional(),
  remarks: z.string().trim().min(3, "Provide brief remarks for the status update").max(500, "Remarks must be under 500 characters"),
});

export const departmentSchema = z.object({
  name: z.string().trim().min(2, "Department name is required").max(80),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(400),
});

export type ComplaintFormValues = z.infer<typeof complaintSchema>;
export type UpdateStatusFormValues = z.infer<typeof updateStatusSchema>;
export type DepartmentFormValues = z.infer<typeof departmentSchema>;

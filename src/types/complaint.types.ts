export type ComplaintCategory =
  | "Road Damage and Potholes"
  | "Garbage Collection"
  | "Water Supply"
  | "Drainage and Sewage"
  | "Streetlight Problems"
  | "Sanitation"
  | "Public Infrastructure"
  | "Other Public Issues";

export type ComplaintStatus =
  | "Submitted"
  | "Under Review"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Rejected";

export type ComplaintPriority = "Low" | "Medium" | "High" | "Critical";

export interface Complaint {
  complaintId: string;
  userId: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  imageUrls: string[];
  location: string;
  latitude: number;
  longitude: number;
  departmentId: string | null;
  assignedStaffId: string | null;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  upvotes?: number;
  upvotedBy?: string[];
  createdAt: Date | null;
  updatedAt: Date | null;
  resolvedAt: Date | null;
}

export interface StatusHistoryEntry {
  historyId: string;
  complaintId: string;
  previousStatus: ComplaintStatus | null;
  newStatus: ComplaintStatus;
  updatedBy: string;
  remarks: string;
  createdAt: Date | null;
}

export interface CreateComplaintInput {
  title: string;
  description: string;
  category: ComplaintCategory;
  imageUrls: string[];
  location: string;
  latitude: number;
  longitude: number;
  priority: ComplaintPriority;
}

export interface UpdateComplaintStatusInput {
  complaintId: string;
  newStatus: ComplaintStatus;
  departmentId?: string | null;
  assignedStaffId?: string | null;
  remarks: string;
}

export interface ComplaintFiltersState {
  search: string;
  status: ComplaintStatus | "All";
  category: ComplaintCategory | "All";
  priority: ComplaintPriority | "All";
  departmentId: string | "All";
}

export interface AnalyticsSummary {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  resolutionRate: number;
  averageResolutionHours: number;
  byCategory: Array<{ name: string; count: number }>;
  byDepartment: Array<{ name: string; count: number; resolved: number }>;
  byLocation: Array<{ name: string; count: number }>;
  monthlyTrend: Array<{ month: string; submitted: number; resolved: number }>;
}

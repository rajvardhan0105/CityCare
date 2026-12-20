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

export const STATUS_TRANSITIONS: Record<(typeof COMPLAINT_STATUSES)[number], (typeof COMPLAINT_STATUSES)[number][]> = {
  Submitted: ["Under Review", "Assigned", "Rejected"],
  "Under Review": ["Assigned", "In Progress", "Rejected"],
  Assigned: ["In Progress", "Under Review", "Rejected"],
  "In Progress": ["Resolved", "Rejected"],
  Resolved: [],
  Rejected: [],
};

export const MAX_UPLOAD_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const DEFAULT_MAP_CENTER: [number, number] = [28.6139, 77.209];
export const DEFAULT_MAP_ZOOM = 13;

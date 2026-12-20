export type UserRole = "citizen" | "admin";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  profileImage: string | null;
  isActive?: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface UpdateProfileInput {
  name: string;
  phone: string;
  profileImage?: string | null;
}

import { collection, doc } from "firebase/firestore";
import { db } from "@/firebase/config";

export const COLLECTIONS = {
  USERS: "users",
  COMPLAINTS: "complaints",
  DEPARTMENTS: "departments",
  NOTIFICATIONS: "notifications",
  STATUS_HISTORY: "statusHistory",
  ANALYTICS: "analytics",
} as const;

export const usersCollection = () => collection(db, COLLECTIONS.USERS);
export const userDoc = (uid: string) => doc(db, COLLECTIONS.USERS, uid);
export const complaintsCollection = () => collection(db, COLLECTIONS.COMPLAINTS);
export const complaintDoc = (complaintId: string) => doc(db, COLLECTIONS.COMPLAINTS, complaintId);
export const departmentsCollection = () => collection(db, COLLECTIONS.DEPARTMENTS);
export const departmentDoc = (departmentId: string) => doc(db, COLLECTIONS.DEPARTMENTS, departmentId);
export const notificationsCollection = () => collection(db, COLLECTIONS.NOTIFICATIONS);
export const notificationDoc = (notificationId: string) => doc(db, COLLECTIONS.NOTIFICATIONS, notificationId);
export const statusHistoryCollection = () => collection(db, COLLECTIONS.STATUS_HISTORY);
export const analyticsOverviewDoc = () => doc(db, COLLECTIONS.ANALYTICS, "overview");

export { db };

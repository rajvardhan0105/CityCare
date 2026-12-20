export interface AppNotification {
  notificationId: string;
  userId: string;
  complaintId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date | null;
}

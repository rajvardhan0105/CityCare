import { limit, onSnapshot, orderBy, query, updateDoc, where, writeBatch, type Unsubscribe } from "firebase/firestore";
import { isLocalDemoMode } from "@/config/app.config";
import { db, notificationDoc, notificationsCollection } from "@/firebase/firestore";
import { localDemoStore } from "@/services/localDemoStore";
import type { AppNotification } from "@/types/notification.types";
import { toDateValue } from "@/utils/formatDate";

export function subscribeUserNotifications(userId: string, onData: (notifications: AppNotification[]) => void, onError?: (error: Error) => void): Unsubscribe {
  if (isLocalDemoMode()) return localDemoStore.subscribeNotifications(userId, onData);
  const q = query(notificationsCollection(), where("userId", "==", userId), orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const data = d.data();
          return {
            notificationId: String(data.notificationId ?? d.id),
            userId: String(data.userId ?? userId),
            complaintId: String(data.complaintId ?? ""),
            title: String(data.title ?? "Update"),
            message: String(data.message ?? ""),
            isRead: Boolean(data.isRead),
            createdAt: toDateValue(data.createdAt),
          };
        })
      );
    },
    (err) => onError?.(err)
  );
}

export async function markNotificationAsRead(notificationId: string): Promise<void> {
  if (isLocalDemoMode()) {
    localDemoStore.markNotificationRead(notificationId);
    return;
  }
  await updateDoc(notificationDoc(notificationId), { isRead: true });
}

export async function markAllNotificationsAsRead(notificationIds: string[]): Promise<void> {
  if (notificationIds.length === 0) return;
  if (isLocalDemoMode()) {
    localDemoStore.markAllNotificationsRead(notificationIds);
    return;
  }
  const batch = writeBatch(db);
  for (const id of notificationIds) batch.update(notificationDoc(id), { isRead: true });
  await batch.commit();
}

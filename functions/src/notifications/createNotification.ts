import * as admin from "firebase-admin";

export interface NotificationPayload {
  userId: string;
  complaintId: string;
  title: string;
  message: string;
}

export async function createNotificationRecord(
  db: admin.firestore.Firestore,
  payload: NotificationPayload,
  transaction?: admin.firestore.Transaction
): Promise<string> {
  const notifRef = db.collection("notifications").doc();
  const data = {
    notificationId: notifRef.id,
    userId: payload.userId,
    complaintId: payload.complaintId,
    title: payload.title,
    message: payload.message,
    isRead: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  if (transaction) {
    transaction.set(notifRef, data);
  } else {
    await notifRef.set(data);
  }

  return notifRef.id;
}

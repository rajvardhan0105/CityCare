import { createContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { markAllNotificationsAsRead, markNotificationAsRead, subscribeUserNotifications } from "@/services/notificationService";
import type { AppNotification } from "@/types/notification.types";

export interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

export const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { firebaseUser } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!firebaseUser) {
      setNotifications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeUserNotifications(
      firebaseUser.uid,
      (items) => {
        setNotifications(items);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, [firebaseUser]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);
  const markAsRead = async (notificationId: string) => {
    await markNotificationAsRead(notificationId);
  };
  const markAllAsRead = async () => {
    await markAllNotificationsAsRead(notifications.filter((n) => !n.isRead).map((n) => n.notificationId));
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, loading, markAsRead, markAllAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
}

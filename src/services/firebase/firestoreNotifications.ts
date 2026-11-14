import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";
import { AppNotification } from "../../types/notification";

export const firestoreNotifications = {
  /**
   * Fetch all notifications for a user from Firestore
   */
  async getNotifications(userId: string): Promise<AppNotification[]> {
    if (!userId) return [];

    try {
      const notifsRef = collection(db, "notifications");
      const q = query(notifsRef, where("userId", "==", userId));
      const snap = await getDocs(q);

      const list: AppNotification[] = [];
      snap.forEach((docSnap) => {
        list.push({ ...(docSnap.data() as AppNotification), id: docSnap.id });
      });

      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      return list;
    } catch (e) {
      console.warn("Failed to fetch notifications from Firestore:", e);
      return [];
    }
  },

  /**
   * Mark a notification as read in Firestore
   */
  async markNotificationRead(id: string): Promise<string> {
    try {
      const notifRef = doc(db, "notifications", id);
      await setDoc(notifRef, { isRead: true }, { merge: true });
    } catch (e) {
      console.warn("Failed to mark notification read in Firestore:", e);
    }
    return id;
  },

  /**
   * Create and send a notification to a user in Firestore
   */
  async sendNotification(
    userId: string,
    notification: Omit<AppNotification, "id" | "createdAt">
  ): Promise<AppNotification> {
    const notifId = `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newNotif: AppNotification & { userId: string } = {
      ...notification,
      id: notifId,
      userId,
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, "notifications", notifId), newNotif);
    } catch (e) {
      console.warn("Failed to save notification to Firestore:", e);
    }

    return newNotif;
  },
};

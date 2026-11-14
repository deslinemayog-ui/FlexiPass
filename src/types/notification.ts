export type NotificationType = 'TRANSACTION' | 'LOAN' | 'INVESTMENT' | 'P2P' | 'SECURITY';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export type NotificationType = "order_placed" | "order_cancelled" | "user_joined";

export type AdminNotification = {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedId: string | null;
  read: boolean;
  createdAt: string;
};

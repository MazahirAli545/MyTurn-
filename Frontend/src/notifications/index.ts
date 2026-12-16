// Notification architecture foundation (Notifee-style abstraction).
// Registration, tiered handling, and dedup are implemented with the notification feature.
export interface NotificationService {
  requestPermission(): Promise<boolean>;
  registerDevice(): Promise<void>;
}

export const notificationService: NotificationService = {
  requestPermission: async () => false,
  registerDevice: async () => undefined,
};

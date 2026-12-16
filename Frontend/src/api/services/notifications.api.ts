import { apiClient } from '../client';
import { dummyNotifications, isDummySession } from '../dummyData';
import { endpoints } from '../endpoints';
import type { Envelope, NotificationDto, PaginatedEnvelope } from '../types';

export async function listNotifications(): Promise<NotificationDto[]> {
  if (await isDummySession()) {
    return dummyNotifications;
  }
  const res = await apiClient.get<PaginatedEnvelope<NotificationDto>>(endpoints.notifications.list, {
    params: { pageSize: 50 },
  });
  return res.data.data;
}

export async function markAllRead(): Promise<{ unreadCount: number }> {
  if (await isDummySession()) {
    return { unreadCount: 0 };
  }
  const res = await apiClient.post<Envelope<{ unreadCount: number }>>(endpoints.notifications.read, {
    all: true,
  });
  return res.data.data;
}

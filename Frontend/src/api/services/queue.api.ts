import axios from 'axios';
import { apiClient } from '../client';
import {
  dummyQueueSnapshot,
  dummyQueueSnapshotFor,
  dummyTimeline,
  isDummySession,
  type DummyQueueContext,
} from '../dummyData';
import { endpoints } from '../endpoints';
import type { ArrivalState, Envelope, QueueSnapshotDto, TimelineItemDto } from '../types';

export async function getMyQueue(context?: DummyQueueContext): Promise<QueueSnapshotDto | null> {
  if (await isDummySession()) {
    return dummyQueueSnapshotFor(context);
  }
  try {
    const res = await apiClient.get<Envelope<QueueSnapshotDto>>(endpoints.queue.me);
    return res.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function updateArrival(arrivalState: ArrivalState): Promise<QueueSnapshotDto> {
  if (await isDummySession()) {
    return dummyQueueSnapshot(arrivalState);
  }
  const res = await apiClient.post<Envelope<QueueSnapshotDto>>(endpoints.queue.arrival, { arrivalState });
  return res.data.data;
}

export async function getTimeline(queueId: string): Promise<TimelineItemDto[]> {
  if (await isDummySession()) {
    return dummyTimeline;
  }
  const res = await apiClient.get<Envelope<TimelineItemDto[]>>(endpoints.queue.timeline(queueId));
  return res.data.data;
}

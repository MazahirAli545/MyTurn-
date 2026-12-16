import { useQuery } from '@tanstack/react-query';
import { getMyQueue } from '../../../api/services/queue.api';
import type { DummyQueueContext } from '../../../api/dummyData';

export function useMyQueue(context?: DummyQueueContext) {
  const key = context?.appointmentId ?? context?.token ?? null;
  return useQuery({ queryKey: ['myQueue', key], queryFn: () => getMyQueue(context) });
}

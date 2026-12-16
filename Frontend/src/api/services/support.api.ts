import { apiClient } from '../client';
import { dummyFaq, isDummySession } from '../dummyData';
import { endpoints } from '../endpoints';
import type { Envelope, FaqEntryDto } from '../types';

export async function getFaq(): Promise<FaqEntryDto[]> {
  if (await isDummySession()) {
    return dummyFaq;
  }
  const res = await apiClient.get<Envelope<FaqEntryDto[]>>(endpoints.support.faq);
  return res.data.data;
}

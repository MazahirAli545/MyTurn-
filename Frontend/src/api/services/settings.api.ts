import { apiClient } from '../client';
import { dummySettings, isDummySession } from '../dummyData';
import { endpoints } from '../endpoints';
import type { AppSettingsDto, Envelope } from '../types';

export async function getSettings(): Promise<AppSettingsDto> {
  if (await isDummySession()) {
    return dummySettings;
  }
  const res = await apiClient.get<Envelope<AppSettingsDto>>(endpoints.settings);
  return res.data.data;
}

export async function updateSettings(input: Partial<AppSettingsDto>): Promise<AppSettingsDto> {
  if (await isDummySession()) {
    return { ...dummySettings, ...input };
  }
  const res = await apiClient.patch<Envelope<AppSettingsDto>>(endpoints.settings, input);
  return res.data.data;
}

import { apiClient } from '../client';
import { dummyUser, isDummySession } from '../dummyData';
import { endpoints } from '../endpoints';
import type { Envelope, ProfileUserDto } from '../types';

export interface PatientProfileDto {
  id: string;
  hospitalId: string;
  displayName: string | null;
  contactPhone: string | null;
}

export async function getMe(): Promise<ProfileUserDto> {
  if (await isDummySession()) {
    return dummyUser;
  }
  const res = await apiClient.get<Envelope<ProfileUserDto>>(endpoints.users.me);
  return res.data.data;
}

export async function getMyPatients(): Promise<PatientProfileDto[]> {
  if (await isDummySession()) {
    return [{ id: dummyUser.id, hospitalId: dummyUser.hospitalId ?? '', displayName: dummyUser.displayName, contactPhone: dummyUser.phone }];
  }
  const res = await apiClient.get<Envelope<PatientProfileDto[]>>(endpoints.patients.me);
  return res.data.data;
}

export async function updateMe(input: { displayName?: string; email?: string }): Promise<ProfileUserDto> {
  if (await isDummySession()) {
    return { ...dummyUser, ...input };
  }
  const res = await apiClient.patch<Envelope<ProfileUserDto>>(endpoints.users.me, input);
  return res.data.data;
}

export async function logout(): Promise<void> {
  if (await isDummySession()) {
    return;
  }
  await apiClient.post(endpoints.auth.logout, {});
}

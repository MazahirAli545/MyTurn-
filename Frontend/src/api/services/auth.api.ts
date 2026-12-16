import { apiClient } from '../client';
import {
  DUMMY_ACCESS_TOKEN,
  DUMMY_REFRESH_TOKEN,
  TEST_OTP,
  TEST_PHONE,
  dummyUser,
  isDummyPhone,
} from '../dummyData';
import { endpoints } from '../endpoints';

export interface AuthUserDto {
  id: string;
  role: 'patient' | 'caregiver' | 'staff';
  phone: string | null;
  email: string | null;
  displayName: string | null;
}

export interface RequestOtpResult {
  destination: string;
  resendInSeconds: number;
}

export interface VerifyOtpResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
}

interface Envelope<T> {
  data: T;
}

// Auth API bound to the approved Phase 8 contract. The OTP code is never in a
// response; verification returns tokens + the user.
export async function requestOtp(input: { phone?: string; email?: string }): Promise<RequestOtpResult> {
  if (isDummyPhone(input.phone)) {
    return { destination: TEST_PHONE, resendInSeconds: 30 };
  }
  const res = await apiClient.post<Envelope<RequestOtpResult>>(endpoints.auth.requestOtp, input);
  return res.data.data;
}

export async function verifyOtp(input: {
  phone?: string;
  email?: string;
  code: string;
}): Promise<VerifyOtpResult> {
  if (isDummyPhone(input.phone) && input.code === TEST_OTP) {
    return { accessToken: DUMMY_ACCESS_TOKEN, refreshToken: DUMMY_REFRESH_TOKEN, user: dummyUser };
  }
  const res = await apiClient.post<Envelope<VerifyOtpResult>>(endpoints.auth.verifyOtp, input);
  return res.data.data;
}

import { useState } from 'react';
import axios from 'axios';
import { useAppDispatch } from '../../../store';
import { setSession } from '../../../store/slices/sessionSlice';
import { secureStorage, SECURE_KEYS } from '../../../storage';
import { requestOtp, verifyOtp } from '../../../api/services/auth.api';

interface AuthChannel {
  phone?: string;
  email?: string;
}

function messageFor(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const code = (error.response?.data as { error?: { code?: string } } | undefined)?.error?.code;
    if (code === 'otp_invalid') return 'That code is incorrect. Resend or contact reception.';
    if (code === 'otp_expired') return 'That code expired. Request a new one.';
    if (code === 'validation_failed') return 'Please check the details and try again.';
    if (!error.response) return 'Unable to reach the server. Please try again.';
  }
  return 'Something went wrong. Please try again.';
}

// Encapsulates the passwordless auth flow with loading/error state.
export function useAuth() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode(channel: AuthChannel): Promise<boolean> {
    setLoading(true);
    setError(null);
    try {
      await requestOtp(channel);
      return true;
    } catch (err) {
      setError(messageFor(err));
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function confirmCode(channel: AuthChannel, code: string): Promise<boolean> {
    setLoading(true);
    setError(null);
    try {
      const result = await verifyOtp({ ...channel, code });
      await secureStorage.set(SECURE_KEYS.accessToken, result.accessToken);
      await secureStorage.set(SECURE_KEYS.refreshToken, result.refreshToken);
      dispatch(setSession({ role: result.user.role, userId: result.user.id }));
      return true;
    } catch (err) {
      setError(messageFor(err));
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, sendCode, confirmCode };
}

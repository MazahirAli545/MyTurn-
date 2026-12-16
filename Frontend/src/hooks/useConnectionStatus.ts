import { useAppSelector } from '../store';
import type { ConnectionStatus } from '../store/slices/connectionSlice';

// Example shared hook exposing the real-time connection status.
export function useConnectionStatus(): ConnectionStatus {
  return useAppSelector((state) => state.connection.status);
}

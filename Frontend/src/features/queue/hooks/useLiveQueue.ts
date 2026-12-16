import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '../../../socket';
import { SECURE_KEYS, secureStorage } from '../../../storage';
import { useAppDispatch } from '../../../store';
import { markUpdated, setStatus } from '../../../store/slices/connectionSlice';

// Subscribes to a provider's live queue room and reconciles by refetching the
// server-authoritative snapshot on every relevant event (Phase 8 socket model).
export function useLiveQueue(doctorId: string | null | undefined): void {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!doctorId) {
      return;
    }
    let active = true;
    const socket = getSocket();

    const refresh = (): void => {
      dispatch(markUpdated(Date.now()));
      void queryClient.invalidateQueries({ queryKey: ['myQueue'] });
    };
    const onConnect = (): void => {
      dispatch(setStatus('live'));
      socket.emit('queue.join', { doctorId });
      refresh();
    };
    const onDisconnect = (): void => {
      dispatch(setStatus('reconnecting'));
    };
    const onError = (): void => {
      dispatch(setStatus('reconnecting'));
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onError);
    socket.on('queue.updated', refresh);
    socket.on('token.changed', refresh);
    socket.on('doctor.status_changed', refresh);

    void (async () => {
      const token = await secureStorage.get(SECURE_KEYS.accessToken);
      if (!active) {
        return;
      }
      socket.auth = { token: token ?? '' };
      if (socket.connected) {
        onConnect();
      } else {
        socket.connect();
      }
    })();

    const heartbeat = setInterval(() => {
      if (socket.connected) {
        socket.emit('heartbeat');
      }
    }, 25000);

    return () => {
      active = false;
      clearInterval(heartbeat);
      if (socket.connected) {
        socket.emit('queue.leave', { doctorId });
      }
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onError);
      socket.off('queue.updated', refresh);
      socket.off('token.changed', refresh);
      socket.off('doctor.status_changed', refresh);
      dispatch(setStatus('offline'));
    };
  }, [doctorId, dispatch, queryClient]);
}

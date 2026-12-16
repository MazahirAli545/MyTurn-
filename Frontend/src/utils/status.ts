export type Tone = 'neutral' | 'success' | 'warning' | 'error' | 'info';

export function queueStatusLabel(status: string): string {
  switch (status) {
    case 'waiting':
      return 'Waiting';
    case 'ready':
      return 'Get ready';
    case 'called':
      return 'Your turn';
    case 'in_progress':
      return 'In consultation';
    case 'completed':
      return 'Completed';
    case 'no_show':
      return 'Missed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}

export function queueStatusTone(status: string): Tone {
  if (status === 'called' || status === 'completed') return 'success';
  if (status === 'ready') return 'warning';
  if (status === 'no_show' || status === 'cancelled') return 'error';
  return 'neutral';
}

export function doctorStatusLabel(availability: string): string {
  switch (availability) {
    case 'active':
      return 'Active';
    case 'delayed':
      return 'Delayed';
    case 'paused':
      return 'Paused';
    case 'unavailable':
      return 'Unavailable';
    default:
      return availability;
  }
}

export function doctorStatusTone(availability: string): Tone {
  if (availability === 'active') return 'success';
  if (availability === 'delayed' || availability === 'paused') return 'warning';
  if (availability === 'unavailable') return 'error';
  return 'neutral';
}

export function appointmentStatusLabel(status: string): string {
  const map: Record<string, string> = {
    booked: 'Booked',
    confirmed: 'Confirmed',
    today: 'Today',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return map[status] ?? status;
}

export function formatEta(seconds: number): string {
  if (seconds <= 0) return 'You are next';
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return 'about 1 min';
  return `about ${minutes} min`;
}

export function connectionBanner(status: string): { message: string; tone: 'info' | 'warning' } | null {
  if (status === 'reconnecting') return { message: 'Reconnecting - showing last known status.', tone: 'warning' };
  if (status === 'offline') return { message: 'Offline - showing your last known status.', tone: 'warning' };
  if (status === 'stale') return { message: 'Updated a moment ago - refreshing.', tone: 'info' };
  return null;
}

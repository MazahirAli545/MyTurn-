// Socket.IO event names from the approved Phase 8 contract. Reference only.
export const socketEvents = {
  queueUpdated: 'queue.updated',
  tokenChanged: 'token.changed',
  doctorStatusChanged: 'doctor.status_changed',
  appointmentUpdated: 'appointment.updated',
  notificationReceived: 'notification.received',
} as const;

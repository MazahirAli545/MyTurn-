// API endpoint paths from the approved Phase 8 contract (relative to base URL).
export const endpoints = {
  auth: {
    requestOtp: '/auth/otp/request',
    verifyOtp: '/auth/otp/verify',
    refresh: '/auth/token/refresh',
    logout: '/auth/logout',
  },
  health: { live: '/health/live', ready: '/health/ready' },
  users: { me: '/users/me' },
  patients: { me: '/patients/me' },
  hospitals: {
    list: '/hospitals',
    one: (id: string) => `/hospitals/${id}`,
    departments: (id: string) => `/hospitals/${id}/departments`,
    doctors: (id: string) => `/hospitals/${id}/doctors`,
  },
  doctors: { status: (id: string) => `/doctors/${id}/status` },
  appointments: {
    base: '/appointments',
    cancel: (id: string) => `/appointments/${id}/cancel`,
  },
  queue: {
    me: '/queue/me',
    arrival: '/queue/me/arrival',
    timeline: (id: string) => `/queue/entries/${id}/timeline`,
  },
  notifications: { list: '/notifications', read: '/notifications/read' },
  settings: '/settings',
  support: { faq: '/support/faq' },
  devices: '/devices',
} as const;

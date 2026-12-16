import { SECURE_KEYS, secureStorage } from '../storage';
import type {
  AppSettingsDto,
  AppointmentDto,
  DepartmentDto,
  DoctorAvailability,
  DoctorDto,
  FaqEntryDto,
  HospitalDto,
  NotificationDto,
  ProfileUserDto,
  QueueEntryDto,
  QueueSnapshotDto,
  TimelineItemDto,
} from './types';

export const TEST_PHONE = '+919351087215';
export const TEST_OTP = '123456';
export const DUMMY_ACCESS_TOKEN = 'dummy-access-token-9351087215';
export const DUMMY_REFRESH_TOKEN = 'dummy-refresh-token-9351087215';

export function isDummyPhone(phone?: string): boolean {
  return phone === TEST_PHONE;
}

export async function isDummySession(): Promise<boolean> {
  return (await secureStorage.get(SECURE_KEYS.accessToken)) === DUMMY_ACCESS_TOKEN;
}

export const dummyUser: ProfileUserDto = {
  id: 'patient-9351087215',
  role: 'patient',
  phone: TEST_PHONE,
  email: 'aisha.khan@example.com',
  displayName: 'Aisha Khan',
  hospitalId: 'hospital-city-care',
};

export const dummyHospitals: HospitalDto[] = [
  {
    id: 'hospital-city-care',
    name: 'City Care Hospital',
    location: 'Banjara Hills, Hyderabad',
    timezone: 'Asia/Kolkata',
    isOpen: true,
    phone: '+91 40 4567 8900',
    address: 'Road No. 12, Banjara Hills, Hyderabad, Telangana 500034',
    about:
      'A multi-speciality hospital offering everyday and specialist care with a live token queue so you can wait from anywhere and arrive just in time.',
    hours: 'Mon-Sat 8:00 AM - 9:00 PM; Sun 9:00 AM - 2:00 PM',
    services: ['General Medicine', 'Cardiology', 'Paediatrics', 'Vaccination', 'Lab Tests', 'Pharmacy'],
  },
  {
    id: 'hospital-green-life',
    name: 'Green Life Clinic',
    location: 'Hitech City, Hyderabad',
    timezone: 'Asia/Kolkata',
    isOpen: true,
    phone: '+91 40 2233 4455',
    address: 'Cyber Towers Rd, Hitech City, Hyderabad, Telangana 500081',
    about: 'A neighbourhood clinic for general medicine and routine check-ups with short waits.',
    hours: 'Mon-Fri 9:00 AM - 7:00 PM',
    services: ['General Medicine', 'Lab Tests'],
  },
  {
    id: 'hospital-sunrise',
    name: 'Sunrise Medical Centre',
    location: 'Jubilee Hills, Hyderabad',
    timezone: 'Asia/Kolkata',
    isOpen: false,
    phone: '+91 40 6677 8899',
    address: 'Rd Number 36, Jubilee Hills, Hyderabad, Telangana 500033',
    about: 'Diagnostic and outpatient services. Currently closed - check opening hours before you visit.',
    hours: 'Mon-Sat 10:00 AM - 6:00 PM',
    services: ['Diagnostics', 'Radiology', 'Lab Tests', 'Outpatient Care'],
  },
];

export const dummyDepartments: DepartmentDto[] = [
  { id: 'dept-general', hospitalId: 'hospital-city-care', name: 'General Medicine' },
  { id: 'dept-cardio', hospitalId: 'hospital-city-care', name: 'Cardiology' },
  { id: 'dept-peds', hospitalId: 'hospital-city-care', name: 'Paediatrics' },
  { id: 'dept-general-green', hospitalId: 'hospital-green-life', name: 'General Medicine' },
];

export const dummyDoctors: DoctorDto[] = [
  { id: 'doctor-sarah', hospitalId: 'hospital-city-care', departmentId: 'dept-general', displayName: 'Dr. Sarah Mitchell', specialty: 'Family Physician', availability: 'active' },
  { id: 'doctor-rao', hospitalId: 'hospital-city-care', departmentId: 'dept-cardio', displayName: 'Dr. Arvind Rao', specialty: 'Cardiologist', availability: 'delayed' },
  { id: 'doctor-meera', hospitalId: 'hospital-city-care', departmentId: 'dept-peds', displayName: 'Dr. Meera Sharma', specialty: 'Paediatrician', availability: 'paused' },
  { id: 'doctor-imran', hospitalId: 'hospital-green-life', departmentId: 'dept-general-green', displayName: 'Dr. Imran Ali', specialty: 'General Physician', availability: 'active' },
];

const now = Date.now();

export const dummyAppointments: AppointmentDto[] = [
  {
    id: 'appointment-today',
    hospitalId: 'hospital-city-care',
    doctorId: 'doctor-sarah',
    type: 'walk_in',
    status: 'today',
    scheduledAt: null,
    createdAt: new Date(now - 45 * 60000).toISOString(),
  },
  {
    id: 'appointment-confirmed',
    hospitalId: 'hospital-city-care',
    doctorId: 'doctor-rao',
    type: 'slot',
    status: 'confirmed',
    scheduledAt: new Date(now + 2 * 60 * 60000).toISOString(),
    createdAt: new Date(now - 2 * 24 * 60 * 60000).toISOString(),
  },
  {
    id: 'appointment-completed',
    hospitalId: 'hospital-green-life',
    doctorId: 'doctor-imran',
    type: 'slot',
    status: 'completed',
    scheduledAt: new Date(now - 7 * 24 * 60 * 60000).toISOString(),
    createdAt: new Date(now - 8 * 24 * 60 * 60000).toISOString(),
  },
];

export function dummyQueueSnapshot(arrivalState: QueueSnapshotDto['arrivalState'] = 'remote'): QueueSnapshotDto {
  return {
    queueId: 'queue-city-care-today',
    doctorId: 'doctor-sarah',
    yourToken: 'A-024',
    currentToken: 'A-021',
    patientsAhead: 3,
    position: 4,
    etaSeconds: 15 * 60,
    expectedCallAt: new Date(Date.now() + 15 * 60000).toISOString(),
    doctorStatus: 'active',
    status: 'waiting',
    arrivalState,
    updatedAt: new Date().toISOString(),
  };
}

// Optional context used to resolve which queue a screen is asking about. Real
// users ignore this (backend only exposes /queue/me); the dummy session uses it
// to build the matching snapshot for a tapped appointment or a fresh booking.
export interface DummyQueueContext {
  appointmentId?: string;
  token?: string;
  doctorId?: string;
}

// Distinct snapshots per seeded active appointment so multiple active queues
// have different tokens/positions/doctors for UI testing.
const DUMMY_QUEUE_BY_APPOINTMENT: Record<string, QueueSnapshotDto> = {
  'appointment-today': {
    queueId: 'queue-city-care-sarah',
    doctorId: 'doctor-sarah',
    yourToken: 'A-024',
    currentToken: 'A-021',
    patientsAhead: 3,
    position: 4,
    etaSeconds: 15 * 60,
    expectedCallAt: new Date(now + 15 * 60000).toISOString(),
    doctorStatus: 'active',
    status: 'waiting',
    arrivalState: 'remote',
    updatedAt: new Date(now).toISOString(),
  },
  'appointment-confirmed': {
    queueId: 'queue-city-care-rao',
    doctorId: 'doctor-rao',
    yourToken: 'C-007',
    currentToken: 'C-003',
    patientsAhead: 4,
    position: 5,
    etaSeconds: 30 * 60,
    expectedCallAt: new Date(now + 30 * 60000).toISOString(),
    doctorStatus: 'delayed',
    status: 'waiting',
    arrivalState: 'remote',
    updatedAt: new Date(now).toISOString(),
  },
};

// Resolves the dummy queue snapshot for a given context. Returns null when no
// appointment/booking is identified so the Home screen shows discovery instead
// of a made-up live queue.
export function dummyQueueSnapshotFor(
  context?: DummyQueueContext,
  arrivalState: QueueSnapshotDto['arrivalState'] = 'remote',
): QueueSnapshotDto | null {
  if (context?.appointmentId) {
    const base = DUMMY_QUEUE_BY_APPOINTMENT[context.appointmentId];
    if (base) {
      return { ...base, arrivalState, updatedAt: new Date().toISOString() };
    }
  }
  if (context?.token) {
    return {
      ...dummyQueueSnapshot(arrivalState),
      yourToken: context.token,
      doctorId: context.doctorId ?? 'doctor-sarah',
    };
  }
  return null;
}

export const dummyTimeline: TimelineItemDto[] = [
  { eventType: 'queue_joined', prevStatus: null, nextStatus: 'waiting', at: new Date(now - 40 * 60000).toISOString(), sequence: 1 },
  { eventType: 'arrival_pending', prevStatus: 'waiting', nextStatus: 'waiting', at: new Date(now - 35 * 60000).toISOString(), sequence: 2 },
  { eventType: 'eta_updated', prevStatus: 'waiting', nextStatus: 'waiting', at: new Date(now - 10 * 60000).toISOString(), sequence: 3 },
];

export const dummyNotifications: NotificationDto[] = [
  { id: 'notification-1', tier: 'queue_opened', status: 'sent', createdAt: new Date(now - 45 * 60000).toISOString() },
  { id: 'notification-2', tier: 'approaching', status: 'sent', createdAt: new Date(now - 12 * 60000).toISOString() },
  { id: 'notification-3', tier: 'called', status: 'read', createdAt: new Date(now - 24 * 60 * 60000).toISOString() },
];

export const dummySettings: AppSettingsDto = {
  theme: 'system',
  locale: 'en-IN',
  notificationsEnabled: true,
};

export const dummyFaq: FaqEntryDto[] = [
  { question: 'How do I know when my turn is close?', answer: 'The app updates your token, people ahead, and estimated wait time from the live queue.' },
  { question: 'Can I arrive after joining the queue?', answer: 'Yes. Tap I have arrived when you reach the clinic so reception can keep your place active.' },
  { question: 'What if I miss my token?', answer: 'Contact reception from the support desk. They can help rejoin or reschedule your visit.' },
];

export function makeDummyAppointment(input: {
  hospitalId: string;
  doctorId: string;
  type: AppointmentDto['type'];
  scheduledAt?: string;
}): { appointment: AppointmentDto; queue: QueueEntryDto } {
  return {
    appointment: {
      id: `appointment-${Date.now()}`,
      hospitalId: input.hospitalId,
      doctorId: input.doctorId,
      type: input.type,
      status: 'today',
      scheduledAt: input.scheduledAt ?? null,
      createdAt: new Date().toISOString(),
    },
    queue: {
      queueId: 'queue-city-care-today',
      token: 'A-024',
      status: 'waiting',
      arrivalState: 'remote',
      doctorId: input.doctorId,
    },
  };
}

export function dummyDoctorStatus(id: string): { doctorId: string; availability: DoctorAvailability } {
  return { doctorId: id, availability: dummyDoctors.find((doctor) => doctor.id === id)?.availability ?? 'active' };
}

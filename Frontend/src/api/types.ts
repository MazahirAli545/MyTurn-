// Response DTOs mirroring the approved Phase 8 API / Phase 7 vocabulary.
export type Role = 'patient' | 'caregiver' | 'staff';
export type DoctorAvailability = 'active' | 'delayed' | 'paused' | 'unavailable';
export type AppointmentType = 'slot' | 'walk_in';
export type AppointmentStatus = 'booked' | 'confirmed' | 'today' | 'completed' | 'cancelled';
export type QueueStatus =
  | 'waiting'
  | 'ready'
  | 'called'
  | 'in_progress'
  | 'completed'
  | 'no_show'
  | 'cancelled';
export type ArrivalState = 'remote' | 'arrived';

export interface Envelope<T> {
  data: T;
}
export interface PaginatedEnvelope<T> {
  data: T[];
  meta: { page: number; pageSize: number; totalCount: number; hasMore: boolean };
}

export interface HospitalDto {
  id: string;
  name: string;
  location: string | null;
  timezone: string;
  isOpen: boolean;
  // Optional patient-visible profile details. Present in demo/dummy data and
  // may be returned by a future hospital-profile endpoint; real list responses
  // can omit them without breaking existing screens.
  phone?: string;
  address?: string;
  about?: string;
  hours?: string;
  services?: string[];
}
export interface DepartmentDto {
  id: string;
  hospitalId: string;
  name: string;
}
export interface DoctorDto {
  id: string;
  hospitalId: string;
  departmentId: string;
  displayName: string;
  specialty: string | null;
  availability: DoctorAvailability;
}
export interface AppointmentDto {
  id: string;
  hospitalId: string;
  doctorId: string;
  type: AppointmentType;
  status: AppointmentStatus;
  scheduledAt: string | null;
  createdAt: string;
}
export interface QueueEntryDto {
  queueId: string;
  token: string;
  status: QueueStatus;
  arrivalState: ArrivalState;
  doctorId: string;
}
export interface QueueSnapshotDto {
  queueId: string;
  doctorId: string;
  yourToken: string;
  currentToken: string | null;
  patientsAhead: number;
  position: number;
  etaSeconds: number;
  expectedCallAt: string;
  doctorStatus: DoctorAvailability;
  status: QueueStatus;
  arrivalState: ArrivalState;
  updatedAt: string;
}
export interface TimelineItemDto {
  eventType: string;
  prevStatus: string | null;
  nextStatus: string;
  at: string;
  sequence: number;
}
export interface NotificationDto {
  id: string;
  tier: string;
  status: string;
  createdAt: string;
}
export interface ProfileUserDto {
  id: string;
  role: Role;
  phone: string | null;
  email: string | null;
  displayName: string | null;
  hospitalId: string | null;
}
export interface AppSettingsDto {
  theme: 'system' | 'light' | 'dark';
  locale: string;
  notificationsEnabled: boolean;
}
export interface FaqEntryDto {
  question: string;
  answer: string;
}

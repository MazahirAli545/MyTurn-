const BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/v1';

const ACCESS = 'admin.access_token';
const REFRESH = 'admin.refresh_token';

export const tokens = {
  get access(): string | null {
    return localStorage.getItem(ACCESS);
  },
  get refresh(): string | null {
    return localStorage.getItem(REFRESH);
  },
  set(access: string, refresh: string): void {
    localStorage.setItem(ACCESS, access);
    localStorage.setItem(REFRESH, refresh);
  },
  clear(): void {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
  },
};

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

interface Envelope<T> {
  data: T;
}
interface ListEnvelope<T> {
  data: T[];
  meta: { page: number; pageSize: number; totalCount: number; hasMore: boolean };
}

async function refreshTokens(): Promise<boolean> {
  const rt = tokens.refresh;
  if (!rt) {
    return false;
  }
  const res = await fetch(`${BASE}/auth/token/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: rt }),
  });
  if (!res.ok) {
    tokens.clear();
    return false;
  }
  const json = (await res.json()) as Envelope<{ accessToken: string; refreshToken: string }>;
  tokens.set(json.data.accessToken, json.data.refreshToken);
  return true;
}

async function raw(method: string, path: string, body?: unknown, retry = true): Promise<Response> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (tokens.access) {
    headers.Authorization = `Bearer ${tokens.access}`;
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && retry && (await refreshTokens())) {
    return raw(method, path, body, false);
  }
  return res;
}

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const json: unknown = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const err = (json as { error?: { code?: string; message?: string } }).error;
    throw new ApiError(err?.code ?? 'error', err?.message ?? 'Request failed', res.status);
  }
  return json as T;
}

export const api = {
  async get<T>(path: string): Promise<T> {
    return (await parse<Envelope<T>>(await raw('GET', path))).data;
  },
  async getList<T>(path: string): Promise<{ items: T[]; meta: ListEnvelope<T>['meta'] }> {
    const json = await parse<ListEnvelope<T>>(await raw('GET', path));
    return { items: json.data, meta: json.meta };
  },
  async post<T>(path: string, body?: unknown): Promise<T> {
    return (await parse<Envelope<T>>(await raw('POST', path, body))).data;
  },
  async patch<T>(path: string, body?: unknown): Promise<T> {
    return (await parse<Envelope<T>>(await raw('PATCH', path, body))).data;
  },
};

// --- Auth ---
export interface AdminUser {
  id: string;
  role: string;
  email: string | null;
  displayName: string | null;
  mustChangePassword?: boolean;
}

export async function requestOtp(email: string): Promise<void> {
  await parse<unknown>(await raw('POST', '/auth/otp/request', { email }));
}

export async function verifyOtp(email: string, code: string): Promise<AdminUser> {
  const json = await parse<Envelope<{ accessToken: string; refreshToken: string; user: AdminUser }>>(
    await raw('POST', '/auth/otp/verify', { email, code }),
  );
  tokens.set(json.data.accessToken, json.data.refreshToken);
  return json.data.user;
}

export async function passwordLogin(email: string, password: string): Promise<AdminUser> {
  const json = await parse<Envelope<{ accessToken: string; refreshToken: string; user: AdminUser }>>(
    await raw('POST', '/auth/password/login', { email, password }),
  );
  tokens.set(json.data.accessToken, json.data.refreshToken);
  return json.data.user;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await parse<unknown>(await raw('POST', '/auth/password/change', { currentPassword, newPassword }));
}

// --- Domain types ---
export interface Hospital {
  id: string;
  name: string;
  location: string | null;
  timezone: string;
  isOpen: boolean;
}
export interface Department {
  id: string;
  hospitalId: string;
  name: string;
}
export interface Doctor {
  id: string;
  hospitalId: string;
  departmentId: string;
  displayName: string;
  specialty: string | null;
  availability: string;
  avgConsultSeconds: number | null;
}
export interface Manager {
  id: string;
  role: string;
  email: string | null;
  displayName: string | null;
  hospitalId: string | null;
  mustChangePassword: boolean;
}
export interface Patient {
  id: string;
  hospitalId: string;
  displayName: string | null;
  contactPhone: string | null;
  createdAt: string;
}
export interface Appointment {
  id: string;
  hospitalId: string;
  doctorId: string;
  type: string;
  status: string;
  scheduledAt: string | null;
  createdAt: string;
}
export interface NotificationRow {
  id: string;
  tier: string;
  status: string;
  createdAt: string;
}
export interface UserRow {
  id: string;
  role: string;
  phone: string | null;
  email: string | null;
  displayName: string | null;
  createdAt: string;
}
export interface AuditRow {
  id: string;
  action: string;
  actorRole: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}
export interface RoleCap {
  role: string;
  capabilities: string[];
}
export interface QueueOverviewRow {
  doctorId: string;
  displayName: string;
  availability: string;
  waitingCount: number;
  currentToken: string | null;
}
export interface QueueEntry {
  queueId: string;
  token: string;
  status: string;
  arrivalState: string;
  doctorId: string;
  doctorName: string;
  patientName: string | null;
  patientPhone: string | null;
}
export interface DashboardData {
  counts: {
    hospitals: number;
    doctors: number;
    patients: number;
    appointmentsToday: number;
    activeQueues: number;
    waiting: number;
  };
  queues: QueueOverviewRow[];
}
export interface Me {
  id: string;
  role: string;
  phone: string | null;
  email: string | null;
  displayName: string | null;
  mustChangePassword?: boolean;
}
// Own-scope identity returned by the hospital_manager portal (GET /portal/me).
export interface PortalMe {
  id: string;
  email: string | null;
  displayName: string | null;
  hospitalId: string;
  hospital: Hospital;
}
export interface Settings {
  theme: string;
  locale: string;
  notificationsEnabled: boolean;
}
export interface Faq {
  question: string;
  answer: string;
}

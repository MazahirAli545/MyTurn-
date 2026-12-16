import { apiClient } from '../client';
import { dummyAppointments, isDummySession, makeDummyAppointment } from '../dummyData';
import { endpoints } from '../endpoints';
import type {
  AppointmentDto,
  AppointmentType,
  Envelope,
  PaginatedEnvelope,
  QueueEntryDto,
} from '../types';

export interface CreateAppointmentInput {
  hospitalId: string;
  doctorId: string;
  type: AppointmentType;
  scheduledAt?: string;
  idempotencyKey?: string;
}

export async function createAppointment(
  input: CreateAppointmentInput,
): Promise<{ appointment: AppointmentDto; queue: QueueEntryDto }> {
  if (await isDummySession()) {
    return makeDummyAppointment(input);
  }
  const res = await apiClient.post<Envelope<{ appointment: AppointmentDto; queue: QueueEntryDto }>>(
    endpoints.appointments.base,
    input,
  );
  return res.data.data;
}

export async function listAppointments(status?: string): Promise<AppointmentDto[]> {
  if (await isDummySession()) {
    return status ? dummyAppointments.filter((appointment) => appointment.status === status) : dummyAppointments;
  }
  const res = await apiClient.get<PaginatedEnvelope<AppointmentDto>>(endpoints.appointments.base, {
    params: { pageSize: 50, ...(status ? { status } : {}) },
  });
  return res.data.data;
}

export async function cancelAppointment(id: string): Promise<AppointmentDto> {
  if (await isDummySession()) {
    return { ...dummyAppointments.find((appointment) => appointment.id === id) ?? dummyAppointments[0], status: 'cancelled' };
  }
  const res = await apiClient.post<Envelope<AppointmentDto>>(endpoints.appointments.cancel(id), {});
  return res.data.data;
}

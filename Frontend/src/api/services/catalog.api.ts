import { apiClient } from '../client';
import {
  dummyDepartments,
  dummyDoctorStatus,
  dummyDoctors,
  dummyHospitals,
  isDummySession,
} from '../dummyData';
import { endpoints } from '../endpoints';
import type {
  DepartmentDto,
  DoctorAvailability,
  DoctorDto,
  Envelope,
  HospitalDto,
  PaginatedEnvelope,
} from '../types';

export async function listHospitals(q?: string): Promise<HospitalDto[]> {
  if (await isDummySession()) {
    const search = q?.toLowerCase();
    return search
      ? dummyHospitals.filter((hospital) =>
          `${hospital.name} ${hospital.location ?? ''}`.toLowerCase().includes(search),
        )
      : dummyHospitals;
  }
  const res = await apiClient.get<PaginatedEnvelope<HospitalDto>>(endpoints.hospitals.list, {
    params: { pageSize: 50, ...(q ? { q } : {}) },
  });
  return res.data.data;
}

export async function getHospital(id: string): Promise<HospitalDto> {
  if (await isDummySession()) {
    return dummyHospitals.find((hospital) => hospital.id === id) ?? dummyHospitals[0];
  }
  const res = await apiClient.get<Envelope<HospitalDto>>(endpoints.hospitals.one(id));
  return res.data.data;
}

export async function listDepartments(hospitalId: string): Promise<DepartmentDto[]> {
  if (await isDummySession()) {
    return dummyDepartments.filter((department) => department.hospitalId === hospitalId);
  }
  const res = await apiClient.get<Envelope<DepartmentDto[]>>(endpoints.hospitals.departments(hospitalId));
  return res.data.data;
}

export async function listDoctors(
  hospitalId: string,
  params: { departmentId?: string; q?: string },
): Promise<DoctorDto[]> {
  if (await isDummySession()) {
    return dummyDoctors.filter(
      (doctor) => doctor.hospitalId === hospitalId && (!params.departmentId || doctor.departmentId === params.departmentId),
    );
  }
  const res = await apiClient.get<PaginatedEnvelope<DoctorDto>>(endpoints.hospitals.doctors(hospitalId), {
    params: { pageSize: 50, ...params },
  });
  return res.data.data;
}

export async function getDoctorStatus(
  id: string,
): Promise<{ doctorId: string; availability: DoctorAvailability }> {
  if (await isDummySession()) {
    return dummyDoctorStatus(id);
  }
  const res = await apiClient.get<Envelope<{ doctorId: string; availability: DoctorAvailability }>>(
    endpoints.doctors.status(id),
  );
  return res.data.data;
}

import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../lib/axios';
import type {
  CreateAppointmentRequest,
  PatientAppointment,
  Prescription,
  Report,
} from '../../types/api';

const myAppointmentsKey = ['patient', 'appointments', 'my'];
const appointmentDetailKey = (id: number | null) => ['patient', 'appointments', id];
const myReportsKey = ['patient', 'reports', 'my'];
const myPrescriptionsKey = ['patient', 'prescriptions', 'my'];

export const useCreateAppointment = () => {
  return useMutation({
    mutationFn: async (payload: CreateAppointmentRequest) => {
      const res = await api.post<CreateAppointmentRequest>('/appointments', payload);
      return res.data;
    },
  });
};

export const useMyAppointments = () => {
  return useQuery({
    queryKey: myAppointmentsKey,
    queryFn: async () => {
      const res = await api.get<PatientAppointment[]>('/appointments/my');
      const data = res.data;
      return Array.isArray(data) ? data : [];
    },
  });
};

export const useAppointmentDetail = (id: number | null) => {
  return useQuery({
    queryKey: appointmentDetailKey(id),
    queryFn: async () => {
      if (id == null) return null;
      const res = await api.get<PatientAppointment[]>(`/appointments/${id}`);
      return res.data;
    },
    enabled: id != null,
  });
};

export const useMyReports = () => {
  return useQuery({
    queryKey: myReportsKey,
    queryFn: async () => {
      const res = await api.get<Report[] | { data: Report[] }>('/reports/my');
      const data = res.data;
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) return data.data;
      return [];
    },
  });
};

export const useMyPrescriptions = () => {
  return useQuery({
    queryKey: myPrescriptionsKey,
    queryFn: async () => {
      const res = await api.get<Prescription[] | { data: Prescription[] }>('/prescriptions/my');
      const data = res.data;
      if (Array.isArray(data)) return data;
      if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) return data.data;
      return [];
    },
  });
};


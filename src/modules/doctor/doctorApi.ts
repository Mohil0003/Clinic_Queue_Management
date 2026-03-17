import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/axios';
import type { DoctorQueueItem, CreatePrescriptionPayload, CreateReportRequest } from '../../types/api';

const doctorQueueKey = ['doctor', 'queue'];

export const useDoctorQueue = () => {
  return useQuery({
    queryKey: doctorQueueKey,
    queryFn: async () => {
      const res = await api.get<DoctorQueueItem[]>('/doctor/queue');
      return res.data;
    },
  });
};

export const useCreatePrescription = (appointmentId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreatePrescriptionPayload) => {
      if (appointmentId == null) throw new Error('Select an appointment first');
      const res = await api.post(`/prescriptions/${appointmentId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doctorQueueKey });
    },
  });
};

export const useCreateReport = (appointmentId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateReportRequest) => {
      if (appointmentId == null) throw new Error('Select an appointment first');
      const body = {
        diagnosis: payload.diagnosis,
        test_recommended: payload.testRecommended,
        remarks: payload.remarks,
      };
      try {
        const res = await api.post(`/reports/${appointmentId}`, body);
        return res.data;
      } catch (err: unknown) {
        const ax = err as { response?: { data?: { error?: string; field?: string } } };
        const data = ax?.response?.data;
        if (data?.error === 'Duplicate value' && data?.field) {
          const putRes = await api.put(`/reports/${appointmentId}`, body);
          return putRes.data;
        }
        throw err;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doctorQueueKey });
    },
  });
};


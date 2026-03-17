import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/axios';
import type { ReceptionQueueItem, ReceptionQueueStatus } from '../../types/api';

const queueKey = ['receptionist', 'queue'];

export const useReceptionQueue = (date: string) => {
  return useQuery({
    queryKey: [...queueKey, date],
    queryFn: async () => {
      const res = await api.get<ReceptionQueueItem[]>('/queue', {
        params: { date },
      });
      const body = res.data;
      if (Array.isArray(body)) return body;
      return [];
    },
    enabled: !!date && /^\d{4}-\d{2}-\d{2}$/.test(date),
  });
};

export const useUpdateQueueStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      queueId,
      status,
    }: {
      queueId: number;
      status: ReceptionQueueStatus;
    }) => {
      const res = await api.patch<ReceptionQueueItem>(`/queue/${queueId}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queueKey });
    },
  });
};


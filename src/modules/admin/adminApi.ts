import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/axios';
import type { GetUsersResponse, User, CreateUserRequest, ClinicInfo } from '../../types/api';
import { useAuth } from '../auth/useAuth';

const usersKey = (clinicId: string | null) => ['admin', 'users', clinicId];
const clinicKey = (clinicId: string | null) => ['admin', 'clinic', clinicId];

export const useAdminUsers = () => {
  const { clinicId } = useAuth();

  return useQuery({
    queryKey: usersKey(clinicId),
    queryFn: async () => {
      if (!clinicId) {
        return { items: [] as User[], total: 0, page: 1, pageSize: 10 } satisfies GetUsersResponse;
      }
      const res = await api.get<GetUsersResponse>('/admin/users', {
        params: {
          clinicId,
        },
      });
      return res.data;
    },
    enabled: !!clinicId,
  });
};

export const useAdminClinic = () => {
  const { clinicId } = useAuth();

  return useQuery({
    queryKey: clinicKey(clinicId),
    queryFn: async () => {
      if (!clinicId) return null;
      const res = await api.get<ClinicInfo>('/admin/clinic', {
        params: { clinicId },
      });
      return res.data;
    },
    enabled: !!clinicId,
  });
};

export const useCreateUser = () => {
  const { clinicId } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Omit<CreateUserRequest, 'clinicId'>) => {
      if (!clinicId) throw new Error('Missing clinicId for creating user');
      const body: CreateUserRequest = {
        ...payload,
        clinicId,
      };
      const res = await api.post<CreateUserRequest>('/admin/users', body);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKey(clinicId) });
    },
  });
};


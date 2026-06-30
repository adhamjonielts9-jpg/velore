import api from './axios';
import { ApiResponse, Role } from '@/types';

export const rolesApi = {
  getAll: () =>
    api.get<ApiResponse<Role[]>>('/roles').then((r) => r.data.data),

  getById: (id: string) =>
    api.get<ApiResponse<Role>>(`/roles/${id}`).then((r) => r.data.data),

  create: (data: unknown) =>
    api.post<ApiResponse<Role>>('/roles', data).then((r) => r.data.data),

  update: (id: string, data: unknown) =>
    api.put<ApiResponse<Role>>(`/roles/${id}`, data).then((r) => r.data.data),

  updatePermissions: (id: string, permissions: unknown) =>
    api.put<ApiResponse<Role>>(`/roles/${id}/permissions`, { permissions }).then((r) => r.data.data),

  delete: (id: string) =>
    api.delete(`/roles/${id}`),
};

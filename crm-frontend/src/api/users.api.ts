import api from './axios';
import { ApiResponse, PaginatedResponse, User } from '@/types';

export const usersApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<User>>('/users', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<ApiResponse<User>>(`/users/${id}`).then((r) => r.data.data),

  create: (data: unknown) =>
    api.post<ApiResponse<User>>('/users', data).then((r) => r.data.data),

  update: (id: string, data: unknown) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data).then((r) => r.data.data),

  updateStatus: (id: string, status: 'ACTIVE' | 'BLOCKED') =>
    api.patch(`/users/${id}/status`, { status }),

  changePassword: (id: string, newPassword: string) =>
    api.patch(`/users/${id}/password`, { newPassword }),

  delete: (id: string) =>
    api.delete(`/users/${id}`),
};

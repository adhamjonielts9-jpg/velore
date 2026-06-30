import api from './axios';
import { ApiResponse, PaginatedResponse, Task } from '@/types';

export const tasksApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Task>>('/tasks', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<ApiResponse<Task>>(`/tasks/${id}`).then((r) => r.data.data),

  create: (data: unknown) =>
    api.post<ApiResponse<Task>>('/tasks', data).then((r) => r.data.data),

  update: (id: string, data: unknown) =>
    api.put<ApiResponse<Task>>(`/tasks/${id}`, data).then((r) => r.data.data),

  updateStatus: (id: string, status: string) =>
    api.patch<ApiResponse<Task>>(`/tasks/${id}/status`, { status }).then((r) => r.data.data),

  delete: (id: string) =>
    api.delete(`/tasks/${id}`),
};

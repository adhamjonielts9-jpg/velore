import api from './axios';
import { ApiResponse, PaginatedResponse, Deal } from '@/types';

export const dealsApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Deal>>('/deals', { params }).then((r) => r.data),

  getPipeline: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<Record<string, { count: number; totalValue: number; deals: Deal[] }>>>('/deals/pipeline', { params }).then((r) => r.data.data),

  getById: (id: string) =>
    api.get<ApiResponse<Deal>>(`/deals/${id}`).then((r) => r.data.data),

  create: (data: unknown) =>
    api.post<ApiResponse<Deal>>('/deals', data).then((r) => r.data.data),

  update: (id: string, data: unknown) =>
    api.put<ApiResponse<Deal>>(`/deals/${id}`, data).then((r) => r.data.data),

  updateStage: (id: string, stage: string) =>
    api.patch<ApiResponse<Deal>>(`/deals/${id}/stage`, { stage }).then((r) => r.data.data),

  delete: (id: string) =>
    api.delete(`/deals/${id}`),
};

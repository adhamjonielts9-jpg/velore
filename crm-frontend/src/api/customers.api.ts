import api from './axios';
import { ApiResponse, PaginatedResponse, Customer, CustomerTimeline } from '@/types';

export const customersApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<Customer>>('/customers', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<ApiResponse<Customer>>(`/customers/${id}`).then((r) => r.data.data),

  create: (data: unknown) =>
    api.post<ApiResponse<Customer>>('/customers', data).then((r) => r.data.data),

  update: (id: string, data: unknown) =>
    api.put<ApiResponse<Customer>>(`/customers/${id}`, data).then((r) => r.data.data),

  delete: (id: string) =>
    api.delete(`/customers/${id}`),

  getTimeline: (id: string, params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<CustomerTimeline>>(`/customers/${id}/timeline`, { params }).then((r) => r.data),

  addNote: (id: string, note: string) =>
    api.post(`/customers/${id}/notes`, { note }),
};

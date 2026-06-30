import api from './axios';
import { ApiResponse } from '@/types';

export const reportsApi = {
  getDashboard: () =>
    api.get<ApiResponse<any>>('/reports/dashboard').then((r) => r.data.data),

  getSalesChart: (params?: Record<string, unknown>) =>
    api.get<ApiResponse<any[]>>('/reports/sales', { params }).then((r) => r.data.data),

  getPipelineChart: () =>
    api.get<ApiResponse<any[]>>('/reports/pipeline').then((r) => r.data.data),
};

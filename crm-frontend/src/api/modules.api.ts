import api from './axios';
import { ApiResponse, Module } from '@/types';

export const modulesApi = {
  getAll: () =>
    api.get<ApiResponse<Module[]>>('/modules').then((r) => r.data.data),
};

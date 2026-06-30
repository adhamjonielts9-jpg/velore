import api from './axios';
import { ApiResponse, User } from '@/types';

export interface LoginPayload { username: string; password: string; }
export interface LoginResponse { accessToken: string; refreshToken: string; user: User; }

export const authApi = {
  login: (data: LoginPayload) =>
    api.post<ApiResponse<LoginResponse>>('/auth/login', data).then((r) => r.data.data),

  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),

  getMe: () =>
    api.get<ApiResponse<User>>('/auth/me').then((r) => r.data.data),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<{ accessToken: string; refreshToken: string }>>('/auth/refresh', { refreshToken })
      .then((r) => r.data.data),
};

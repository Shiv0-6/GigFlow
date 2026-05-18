import { api } from './api';
import { ApiResponse, User } from '../types';

interface LoginDto {
  email: string;
  password: string;
}

interface RegisterDto {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'sales';
}

interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  login: async (data: LoginDto): Promise<ApiResponse<AuthResponse>> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return res.data;
  },

  register: async (data: RegisterDto): Promise<ApiResponse<AuthResponse>> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', data);
    return res.data;
  },

  getMe: async (): Promise<ApiResponse<{ user: User }>> => {
    const res = await api.get<ApiResponse<{ user: User }>>('/auth/me');
    return res.data;
  },

  getUsers: async (): Promise<ApiResponse<{ users: User[]; total: number }>> => {
    const res = await api.get<ApiResponse<{ users: User[]; total: number }>>('/auth/users');
    return res.data;
  },

  updateUserRole: async (userId: string, role: 'admin' | 'sales'): Promise<ApiResponse<{ user: User }>> => {
    const res = await api.patch<ApiResponse<{ user: User }>>(`/auth/users/${userId}/role`, { role });
    return res.data;
  },
};

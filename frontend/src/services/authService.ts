import { api } from './api';
import type { AuthResponse, LoginBody, RegisterBody, User } from '../types/types';

export const register = async (body: RegisterBody) => {
  const response = await api.post<AuthResponse>('/auth/register', body);

  return response.data;
};

export const login = async (body: LoginBody) => {
  const response = await api.post<AuthResponse>('/auth/login', body);

  return response.data;
};

// Google Login
export const googleLogin = async (credential: string) => {
  const response = await api.post<AuthResponse>('/auth/google', { credential });

  return response.data;
};

export const logout = async () => {
  await api.post('/auth/logout');
};

export const getMe = async () => {
  const response = await api.get<{ user: User }>('/auth/me');

  return response.data;
};

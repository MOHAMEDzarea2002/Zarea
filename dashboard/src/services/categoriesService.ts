import { api } from './api';
import type { Category } from '../types/types';

export const getCategories = async (): Promise<Category[]> => {
  const res = await api.get('/categories');
  return Array.isArray(res.data) ? res.data : res.data.data;
};

export const createCategory = async (form: FormData) => {
  const res = await api.post('/categories', form);
  return res.data;
};

export const updateCategory = async (id: string, form: FormData) => {
  const res = await api.put(`/categories/${id}`, form);
  return res.data;
};

export const deleteCategory = async (id: string) => {
  await api.delete(`/categories/${id}`);
};

import { api } from './api';

export interface Doc {
  id: number;
  userId: number;
  title: string;
  content: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
}

export const docService = {
  create: async (title: string): Promise<Doc> => {
    const res = await api.post<ApiResponse<Doc>>('/api/docs', { title });
    if (!res.success || !res.data) throw new Error('Failed to create document');
    return res.data;
  },
  list: async (): Promise<Doc[]> => {
    const res = await api.get<ApiResponse<Doc[]>>('/api/docs');
    if (!res.success || !res.data) return [];
    return res.data;
  },
  get: async (id: number): Promise<Doc> => {
    const res = await api.get<ApiResponse<Doc>>(`/api/docs/${String(id)}`);
    if (!res.success || !res.data) throw new Error('Document not found');
    return res.data;
  },
};


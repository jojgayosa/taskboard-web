import api from './axios';
import {
  CommentDto,
  CreateCommentRequest,
  UpdateCommentRequest,
} from '../types';

export const commentsApi = {
  getByTask: async (taskId: string): Promise<CommentDto[]> => {
    const response = await api.get<CommentDto[]>(`/comments/task/${taskId}`);
    return response.data;
  },

  create: async (data: CreateCommentRequest): Promise<CommentDto> => {
    const response = await api.post<CommentDto>('/comments', data);
    return response.data;
  },

  update: async (
    id: string,
    data: UpdateCommentRequest
  ): Promise<CommentDto> => {
    const response = await api.put<CommentDto>(`/comments/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/comments/${id}`);
  },
};

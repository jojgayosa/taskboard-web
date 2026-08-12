import api from './axios';
import {
  TaskDto,
  TaskDetailDto,
  CreateTaskRequest,
  UpdateTaskRequest,
  MoveTaskRequest,
  Priority,
} from '../types';

export const tasksApi = {
  getByColumn: async (
    columnId: string,
    priority?: Priority
  ): Promise<TaskDto[]> => {
    const params = priority !== undefined ? { priority } : {};
    const response = await api.get<TaskDto[]>(`/tasks/column/${columnId}`, {
      params,
    });
    return response.data;
  },

  getById: async (id: string): Promise<TaskDetailDto> => {
    const response = await api.get<TaskDetailDto>(`/tasks/${id}`);
    return response.data;
  },

  create: async (data: CreateTaskRequest): Promise<TaskDto> => {
    const response = await api.post<TaskDto>('/tasks', data);
    return response.data;
  },

  update: async (id: string, data: UpdateTaskRequest): Promise<TaskDto> => {
    const response = await api.put<TaskDto>(`/tasks/${id}`, data);
    return response.data;
  },

  move: async (id: string, data: MoveTaskRequest): Promise<void> => {
    await api.patch(`/tasks/${id}/move`, data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

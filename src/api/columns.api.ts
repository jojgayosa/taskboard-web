import api from './axios';
import {
  ColumnDto,
  CreateColumnRequest,
  UpdateColumnRequest,
  ReorderColumnDto,
} from '../types';

export const columnsApi = {
  getByProject: async (projectId: string): Promise<ColumnDto[]> => {
    const response = await api.get<ColumnDto[]>(
      `/projects/${projectId}/columns`
    );
    return response.data;
  },

  create: async (
    projectId: string,
    data: CreateColumnRequest
  ): Promise<ColumnDto> => {
    const response = await api.post<ColumnDto>(
      `/projects/${projectId}/columns`,
      data
    );
    return response.data;
  },

  update: async (
    projectId: string,
    columnId: string,
    data: UpdateColumnRequest
  ): Promise<ColumnDto> => {
    const response = await api.put<ColumnDto>(
      `/projects/${projectId}/columns/${columnId}`,
      data
    );
    return response.data;
  },

  delete: async (projectId: string, columnId: string): Promise<void> => {
    await api.delete(`/projects/${projectId}/columns/${columnId}`);
  },

  reorder: async (
    projectId: string,
    columns: ReorderColumnDto[]
  ): Promise<void> => {
    await api.patch(`/projects/${projectId}/columns/reorder`, columns);
  },
};

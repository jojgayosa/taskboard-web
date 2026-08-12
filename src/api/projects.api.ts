import api from './axios';
import {
  ProjectDto,
  ProjectDetailDto,
  CreateProjectRequest,
  UpdateProjectRequest,
} from '../types';

export const projectsApi = {
  getAll: async (): Promise<ProjectDto[]> => {
    const response = await api.get<ProjectDto[]>('/projects');
    return response.data;
  },

  getById: async (id: string): Promise<ProjectDetailDto> => {
    const response = await api.get<ProjectDetailDto>(`/projects/${id}`);
    return response.data;
  },

  create: async (data: CreateProjectRequest): Promise<ProjectDto> => {
    const response = await api.post<ProjectDto>('/projects', data);
    return response.data;
  },

  update: async (id: string, data: UpdateProjectRequest): Promise<ProjectDto> => {
    const response = await api.put<ProjectDto>(`/projects/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};

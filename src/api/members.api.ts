import api from './axios';
import {
  MemberDto,
  AddMemberRequest,
  UpdateRoleRequest,
} from '../types';

export const membersApi = {
  getByProject: async (projectId: string): Promise<MemberDto[]> => {
    const response = await api.get<MemberDto[]>(
      `/projects/${projectId}/members`
    );
    return response.data;
  },

  add: async (
    projectId: string,
    data: AddMemberRequest
  ): Promise<MemberDto> => {
    const response = await api.post<MemberDto>(
      `/projects/${projectId}/members`,
      data
    );
    return response.data;
  },

  updateRole: async (
    projectId: string,
    userId: string,
    data: UpdateRoleRequest
  ): Promise<MemberDto> => {
    const response = await api.put<MemberDto>(
      `/projects/${projectId}/members/${userId}/role`,
      data
    );
    return response.data;
  },

  remove: async (projectId: string, userId: string): Promise<void> => {
    await api.delete(`/projects/${projectId}/members/${userId}`);
  },
};

import { create } from 'zustand';
import { projectsApi } from '../api/projects.api';
import { ProjectDto, CreateProjectRequest, UpdateProjectRequest } from '../types';

interface ProjectState {
  projects: ProjectDto[];
  isLoading: boolean;

  fetchProjects: () => Promise<void>;
  createProject: (data: CreateProjectRequest) => Promise<ProjectDto>;
  updateProject: (id: string, data: UpdateProjectRequest) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  isLoading: false,

  fetchProjects: async () => {
    set({ isLoading: true });
    try {
      const projects = await projectsApi.getAll();
      set({ projects, isLoading: false });
    } catch {
      set({ isLoading: false });
      throw new Error('Failed to fetch projects');
    }
  },

  createProject: async (data: CreateProjectRequest) => {
    const project = await projectsApi.create(data);
    set((state) => ({ projects: [project, ...state.projects] }));
    return project;
  },

  updateProject: async (id: string, data: UpdateProjectRequest) => {
    const updated = await projectsApi.update(id, data);
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? updated : p)),
    }));
  },

  deleteProject: async (id: string) => {
    await projectsApi.delete(id);
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    }));
  },
}));

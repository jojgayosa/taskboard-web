import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Folder,
  Loader2,
  Pencil,
  Trash2,
  Users,
  Calendar,
} from 'lucide-react';
import { useProjectStore } from '../stores/project.store';
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { Input } from '../components/UI/Input';
import { ProjectDto } from '../types';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/auth.store';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { projects, isLoading, fetchProjects, createProject, updateProject, deleteProject } =
    useProjectStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectDto | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) {
      toast.error('Project name is required');
      return;
    }
    setIsSaving(true);
    try {
      const project = await createProject({
        name: form.name.trim(),
        description: form.description || undefined,
      });
      setShowCreateModal(false);
      setForm({ name: '', description: '' });
      toast.success('Project created!');
      navigate(`/board/${project.id}`);
    } catch {
      toast.error('Failed to create project');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingProject || !form.name.trim()) return;
    setIsSaving(true);
    try {
      await updateProject(editingProject.id, {
        id: editingProject.id,
        name: form.name.trim(),
        description: form.description || undefined,
      });
      setEditingProject(null);
      toast.success('Project updated');
    } catch {
      toast.error('Failed to update project');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (projectId: string) => {
    if (!confirm('Delete this project and all its data?')) return;
    try {
      await deleteProject(projectId);
      toast.success('Project deleted');
    } catch {
      toast.error('Failed to delete project');
    }
  };

  const openEditModal = (project: ProjectDto) => {
    setEditingProject(project);
    setForm({ name: project.name, description: project.description || '' });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.username} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {projects.length === 0
              ? 'Create your first project to get started'
              : `You have ${projects.length} project${projects.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <Button onClick={() => setShowCreateModal(true)} size="lg">
          <Plus size={18} />
          New Project
        </Button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-primary-600" size={32} />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <Folder size={28} className="text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No projects yet
          </h3>
          <p className="text-gray-500 mb-6 max-w-sm">
            Create your first project to start organizing your tasks in a
            Kanban board.
          </p>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Create Project
          </Button>
        </div>
      )}

      {/* Project grid */}
      {!isLoading && projects.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-card-hover hover:border-primary-200 transition-all duration-200 cursor-pointer group"
              onClick={() => navigate(`/board/${project.id}`)}
            >
              {/* Icon + actions */}
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Folder size={20} className="text-primary-600" />
                </div>

                <div
                  className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => openEditModal(project)}
                    className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  {project.ownerId === user?.userId && (
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Name + description */}
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                {project.name}
              </h3>
              {project.description && (
                <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                  {project.description}
                </p>
              )}

              {/* Footer */}
              <div className="flex items-center gap-3 text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100">
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {format(new Date(project.createdDate), 'MMM d, yyyy')}
                </span>
                {project.ownerId === user?.userId && (
                  <span className="flex items-center gap-1">
                    <Users size={11} />
                    Owner
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="New Project"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Project Name"
            required
            placeholder="e.g. Website Redesign"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoFocus
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              rows={3}
              placeholder="What is this project about?"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              isLoading={isSaving}
              className="flex-1"
            >
              Create Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingProject}
        onClose={() => setEditingProject(null)}
        title="Edit Project"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Project Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoFocus
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              variant="secondary"
              onClick={() => setEditingProject(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              isLoading={isSaving}
              className="flex-1"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Users, Plus, Loader2 } from 'lucide-react';
import { KanbanBoard } from '../components/Board/KanbanBoard';
import { CreateTaskModal } from '../components/Modals/CreateTaskModal';
import { TaskDetailModal } from '../components/Modals/TaskDetailModal';
import { MembersModal } from '../components/Modals/AddMemberModal';
import { Modal } from '../components/UI/Modal';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { useBoardStore } from '../stores/board.store';
import { membersApi } from '../api/members.api';
import { projectsApi } from '../api/projects.api';
import { ColumnDto, MemberDto, ProjectDetailDto, ProjectRole } from '../types';
import { useAuthStore } from '../stores/auth.store';
import toast from 'react-hot-toast';

export const BoardPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { fetchColumns, createColumn, updateColumn, clearBoard } = useBoardStore();

  const [project, setProject] = useState<ProjectDetailDto | null>(null);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [createTaskColumnId, setCreateTaskColumnId] = useState<string | null>(null);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [showAddColumnModal, setShowAddColumnModal] = useState(false);
  const [editingColumn, setEditingColumn] = useState<ColumnDto | null>(null);
  const [columnName, setColumnName] = useState('');
  const [isSavingColumn, setIsSavingColumn] = useState(false);

  useEffect(() => {
    if (!projectId) return;

    const loadBoard = async () => {
      setIsLoading(true);
      try {
        const [projectDetail, projectMembers] = await Promise.all([
          projectsApi.getById(projectId),
          membersApi.getByProject(projectId),
        ]);
        setProject(projectDetail);
        setMembers(projectMembers);
        await fetchColumns(projectId);
      } catch {
        toast.error('Failed to load board');
        navigate('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    loadBoard();

    return () => clearBoard();
  }, [projectId]);

  const isOwner = members.find(
    (m) => m.userId === user?.userId
  )?.role === ProjectRole.Owner;

  const handleAddColumn = async () => {
    if (!columnName.trim() || !projectId) return;
    setIsSavingColumn(true);
    try {
      await createColumn(projectId, { name: columnName.trim() });
      setColumnName('');
      setShowAddColumnModal(false);
      toast.success('Column added');
    } catch {
      toast.error('Failed to add column');
    } finally {
      setIsSavingColumn(false);
    }
  };

  const handleEditColumn = async () => {
    if (!editingColumn || !columnName.trim() || !projectId) return;
    setIsSavingColumn(true);
    try {
      await updateColumn(projectId, editingColumn.id, {
        name: columnName.trim(),
      });
      setEditingColumn(null);
      setColumnName('');
      toast.success('Column renamed');
    } catch {
      toast.error('Failed to rename column');
    } finally {
      setIsSavingColumn(false);
    }
  };

  const openEditColumn = (column: ColumnDto) => {
    setEditingColumn(column);
    setColumnName(column.name);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <Loader2 className="animate-spin text-primary-600" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Board header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="font-semibold text-gray-900">{project?.name}</h2>
            {project?.description && (
              <p className="text-xs text-gray-500">{project.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Member count */}
          <button
            onClick={() => setShowMembersModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Users size={15} />
            <span>{members.length} member{members.length !== 1 ? 's' : ''}</span>
          </button>

          {/* Add column */}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setShowAddColumnModal(true)}
          >
            <Plus size={14} />
            Add Column
          </Button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        {projectId && (
          <KanbanBoard
            projectId={projectId}
            onTaskClick={(taskId) => setSelectedTaskId(taskId)}
            onAddTask={(columnId) => setCreateTaskColumnId(columnId)}
            onAddColumn={() => setShowAddColumnModal(true)}
            onEditColumn={openEditColumn}
          />
        )}
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={!!createTaskColumnId}
        onClose={() => setCreateTaskColumnId(null)}
        columnId={createTaskColumnId || ''}
        members={members}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        taskId={selectedTaskId}
        members={members}
        projectId={projectId || ''}
      />

      {/* Members Modal */}
      <MembersModal
        isOpen={showMembersModal}
        onClose={() => setShowMembersModal(false)}
        projectId={projectId || ''}
        members={members}
        onMembersChange={setMembers}
        isOwner={isOwner}
      />

      {/* Add Column Modal */}
      <Modal
        isOpen={showAddColumnModal}
        onClose={() => {
          setShowAddColumnModal(false);
          setColumnName('');
        }}
        title="Add Column"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Column Name"
            placeholder="e.g. In Progress"
            value={columnName}
            onChange={(e) => setColumnName(e.target.value)}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddColumn();
            }}
          />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowAddColumnModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddColumn}
              isLoading={isSavingColumn}
              className="flex-1"
            >
              Add Column
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Column Modal */}
      <Modal
        isOpen={!!editingColumn}
        onClose={() => {
          setEditingColumn(null);
          setColumnName('');
        }}
        title="Rename Column"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Column Name"
            value={columnName}
            onChange={(e) => setColumnName(e.target.value)}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleEditColumn();
            }}
          />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setEditingColumn(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditColumn}
              isLoading={isSavingColumn}
              className="flex-1"
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

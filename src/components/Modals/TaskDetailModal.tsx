import { useState, useEffect } from 'react';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { useBoardStore } from '../../stores/board.store';
import { commentsApi } from '../../api/comments.api';
import { useAuthStore } from '../../stores/auth.store';
import { Priority, MemberDto, CommentDto } from '../../types';
import { format } from 'date-fns';
import {
  Calendar,
  User,
  MessageSquare,
  Activity,
  Trash2,
  Send,
  Pencil,
  X,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string | null;
  members: MemberDto[];
  projectId: string;
}

const priorityLabels = {
  [Priority.Low]: { label: 'Low', className: 'bg-gray-100 text-gray-600' },
  [Priority.Medium]: { label: 'Medium', className: 'bg-blue-100 text-blue-600' },
  [Priority.High]: { label: 'High', className: 'bg-orange-100 text-orange-600' },
  [Priority.Urgent]: { label: 'Urgent', className: 'bg-red-100 text-red-600' },
};

export const TaskDetailModal = ({
  isOpen,
  onClose,
  taskId,
  members,
}: TaskDetailModalProps) => {
  const { selectedTask, fetchTaskDetail, updateTask, deleteTask, clearSelectedTask } = useBoardStore();
  const { user } = useAuthStore();

  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [comments, setComments] = useState<CommentDto[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingMessage, setEditingMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'comments' | 'activity'>('comments');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: Priority.Medium,
    dueDate: '',
    assignedUserId: '',
  });

  useEffect(() => {
    if (taskId && isOpen) {
      fetchTaskDetail(taskId).then(() => {});
    }
  }, [taskId, isOpen]);

  useEffect(() => {
    if (selectedTask) {
      setComments(selectedTask.comments);
      setEditForm({
        title: selectedTask.title,
        description: selectedTask.description || '',
        priority: selectedTask.priority,
        dueDate: selectedTask.dueDate
          ? new Date(selectedTask.dueDate).toISOString().split('T')[0]
          : '',
        assignedUserId: selectedTask.assignedUserId || '',
      });
    }
  }, [selectedTask]);

  const handleClose = () => {
    clearSelectedTask();
    setIsEditing(false);
    setNewComment('');
    onClose();
  };

  const handleSaveEdit = async () => {
    if (!selectedTask) return;
    try {
      await updateTask(selectedTask.id, {
        title: editForm.title,
        description: editForm.description || undefined,
        priority: editForm.priority,
        dueDate: editForm.dueDate || undefined,
        assignedUserId: editForm.assignedUserId || undefined,
      });
      setIsEditing(false);
      toast.success('Task updated');
      fetchTaskDetail(selectedTask.id);
    } catch {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!selectedTask) return;
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask(selectedTask.id, selectedTask.columnId);
      toast.success('Task deleted');
      handleClose();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedTask) return;
    setIsSubmittingComment(true);
    try {
      const comment = await commentsApi.create({
        taskId: selectedTask.id,
        message: newComment.trim(),
      });
      setComments((prev) => [...prev, comment]);
      setNewComment('');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleEditComment = async (commentId: string) => {
    try {
      const updated = await commentsApi.update(commentId, {
        message: editingMessage,
      });
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? updated : c))
      );
      setEditingCommentId(null);
    } catch {
      toast.error('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentsApi.delete(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  if (!selectedTask) return null;

  const priority = priorityLabels[selectedTask.priority];

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Task Detail" size="xl">
      <div className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto pr-1">

        {/* Title */}
        {isEditing ? (
          <input
            className="text-lg font-semibold text-gray-900 border-b-2 border-primary-400 focus:outline-none pb-1 w-full"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            autoFocus
          />
        ) : (
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {selectedTask.title}
            </h3>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={handleDelete}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Meta info */}
        <div className="flex flex-wrap gap-3">
          {/* Priority */}
          {isEditing ? (
            <select
              className="text-xs px-2 py-1 border border-gray-300 rounded-full focus:outline-none focus:ring-1 focus:ring-primary-400"
              value={editForm.priority}
              onChange={(e) =>
                setEditForm({ ...editForm, priority: Number(e.target.value) })
              }
            >
              <option value={Priority.Low}>Low</option>
              <option value={Priority.Medium}>Medium</option>
              <option value={Priority.High}>High</option>
              <option value={Priority.Urgent}>Urgent</option>
            </select>
          ) : (
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priority.className}`}>
              {priority.label}
            </span>
          )}

          {/* Column */}
          <span className="text-xs px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full">
            {selectedTask.columnName}
          </span>

          {/* Due date */}
          {isEditing ? (
            <input
              type="date"
              className="text-xs border border-gray-300 rounded-full px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-400"
              value={editForm.dueDate}
              onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
            />
          ) : selectedTask.dueDate ? (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar size={12} />
              {format(new Date(selectedTask.dueDate), 'MMM d, yyyy')}
            </span>
          ) : null}

          {/* Assignee */}
          {isEditing ? (
            <select
              className="text-xs border border-gray-300 rounded-full px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-400"
              value={editForm.assignedUserId}
              onChange={(e) =>
                setEditForm({ ...editForm, assignedUserId: e.target.value })
              }
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.username}
                </option>
              ))}
            </select>
          ) : selectedTask.assignedUsername ? (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <User size={12} />
              {selectedTask.assignedUsername}
            </span>
          ) : null}
        </div>

        {/* Edit save/cancel */}
        {isEditing && (
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSaveEdit}>
              <Check size={13} /> Save
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setIsEditing(false)}>
              <X size={13} /> Cancel
            </Button>
          </div>
        )}

        {/* Description */}
        {isEditing ? (
          <textarea
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={3}
            placeholder="Add description..."
            value={editForm.description}
            onChange={(e) =>
              setEditForm({ ...editForm, description: e.target.value })
            }
          />
        ) : selectedTask.description ? (
          <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
            {selectedTask.description}
          </p>
        ) : null}

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('comments')}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'comments'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <MessageSquare size={14} />
            Comments ({comments.length})
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'activity'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Activity size={14} />
            Activity ({selectedTask.activityLogs.length})
          </button>
        </div>

        {/* Comments Tab */}
        {activeTab === 'comments' && (
          <div className="flex flex-col gap-3">
            {comments.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">
                No comments yet. Be the first!
              </p>
            )}

            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User size={12} className="text-primary-700" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-800">
                        {comment.username}
                      </span>
                      <span className="text-xs text-gray-400">
                        {format(new Date(comment.createdDate), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    {comment.userId === user?.userId && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingCommentId(comment.id);
                            setEditingMessage(comment.message);
                          }}
                          className="p-1 text-gray-300 hover:text-primary-500 transition-colors"
                        >
                          <Pencil size={11} />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    )}
                  </div>

                  {editingCommentId === comment.id ? (
                    <div className="flex gap-2 mt-1">
                      <input
                        className="flex-1 text-sm border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-400"
                        value={editingMessage}
                        onChange={(e) => setEditingMessage(e.target.value)}
                        autoFocus
                      />
                      <button
                        onClick={() => handleEditComment(comment.id)}
                        className="p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        <Check size={12} />
                      </button>
                      <button
                        onClick={() => setEditingCommentId(null)}
                        className="p-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-700 mt-0.5">
                      {comment.message}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {/* Add comment */}
            <div className="flex gap-2 pt-1">
              <input
                className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
              />
              <Button
                size="sm"
                onClick={handleAddComment}
                isLoading={isSubmittingComment}
                disabled={!newComment.trim()}
              >
                <Send size={14} />
              </Button>
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="flex flex-col gap-2">
            {selectedTask.activityLogs.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">
                No activity yet.
              </p>
            )}
            {selectedTask.activityLogs.map((log) => (
              <div key={log.id} className="flex gap-3 items-start">
                <div className="w-1.5 h-1.5 bg-primary-400 rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-700">{log.action}</p>
                  <p className="text-xs text-gray-400">
                    {format(new Date(log.createdDate), 'MMM d, h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

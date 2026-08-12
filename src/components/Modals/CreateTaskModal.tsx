import { useState } from 'react';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { useBoardStore } from '../../stores/board.store';
import { Priority, MemberDto } from '../../types';
import toast from 'react-hot-toast';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  columnId: string;
  members: MemberDto[];
}

const priorities = [
  { value: Priority.Low, label: 'Low' },
  { value: Priority.Medium, label: 'Medium' },
  { value: Priority.High, label: 'High' },
  { value: Priority.Urgent, label: 'Urgent' },
];

export const CreateTaskModal = ({
  isOpen,
  onClose,
  columnId,
  members,
}: CreateTaskModalProps) => {
  const { createTask } = useBoardStore();
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: Priority.Medium,
    dueDate: '',
    assignedUserId: '',
  });

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }

    setIsLoading(true);
    try {
      await createTask({
        columnId,
        title: form.title.trim(),
        description: form.description || undefined,
        priority: form.priority,
        dueDate: form.dueDate || undefined,
        assignedUserId: form.assignedUserId || undefined,
      });

      toast.success('Task created');
      setForm({
        title: '',
        description: '',
        priority: Priority.Medium,
        dueDate: '',
        assignedUserId: '',
      });
      onClose();
    } catch {
      toast.error('Failed to create task');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Task">
      <div className="flex flex-col gap-4">
        <Input
          label="Title"
          required
          placeholder="What needs to be done?"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          autoFocus
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={3}
            placeholder="Add more details..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Priority</label>
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button
                key={p.value}
                onClick={() => setForm({ ...form, priority: p.value })}
                className={`
                  flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all
                  ${form.priority === p.value
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400'
                  }
                `}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Due Date"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          min={new Date().toISOString().split('T')[0]}
        />

        {members.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Assign to
            </label>
            <select
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={form.assignedUserId}
              onChange={(e) =>
                setForm({ ...form, assignedUserId: e.target.value })
              }
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.username}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            isLoading={isLoading}
            className="flex-1"
          >
            Create Task
          </Button>
        </div>
      </div>
    </Modal>
  );
};

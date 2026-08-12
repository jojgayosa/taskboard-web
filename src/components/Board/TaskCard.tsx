import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageSquare, Calendar, User, GripVertical } from 'lucide-react';
import { TaskDto, Priority } from '../../types';
import { format } from 'date-fns';

interface TaskCardProps {
  task: TaskDto;
  onClick: () => void;
}

const priorityConfig = {
  [Priority.Low]: {
    label: 'Low',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
    dot: 'bg-gray-400',
  },
  [Priority.Medium]: {
    label: 'Medium',
    className: 'bg-blue-50 text-blue-600 border-blue-200',
    dot: 'bg-blue-500',
  },
  [Priority.High]: {
    label: 'High',
    className: 'bg-orange-50 text-orange-600 border-orange-200',
    dot: 'bg-orange-500',
  },
  [Priority.Urgent]: {
    label: 'Urgent',
    className: 'bg-red-50 text-red-600 border-red-200',
    dot: 'bg-red-500',
  },
};

export const TaskCard = ({ task, onClick }: TaskCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priority = priorityConfig[task.priority];
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        bg-white rounded-lg border border-gray-200 p-3 shadow-card
        hover:shadow-card-hover hover:border-gray-300 transition-all duration-200
        cursor-pointer group
        ${isDragging ? 'ring-2 ring-primary-400 shadow-lg' : ''}
      `}
      onClick={onClick}
    >
      {/* Drag handle + Priority */}
      <div className="flex items-center justify-between mb-2">
        <span
          className={`
            inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium
            rounded-full border ${priority.className}
          `}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
          {priority.label}
        </span>

        <button
          {...attributes}
          {...listeners}
          className="p-1 text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical size={14} />
        </button>
      </div>

      {/* Title */}
      <h4 className="text-sm font-medium text-gray-900 leading-snug mb-2 line-clamp-2">
        {task.title}
      </h4>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-2">
          {/* Due date */}
          {task.dueDate && (
            <span
              className={`flex items-center gap-1 ${
                isOverdue ? 'text-red-500' : 'text-gray-400'
              }`}
            >
              <Calendar size={11} />
              {format(new Date(task.dueDate), 'MMM d')}
            </span>
          )}

          {/* Comments */}
          {task.commentCount > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare size={11} />
              {task.commentCount}
            </span>
          )}
        </div>

        {/* Assigned user */}
        {task.assignedUsername && (
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center">
              <User size={10} className="text-primary-700" />
            </div>
            <span className="text-gray-500">{task.assignedUsername}</span>
          </div>
        )}
      </div>
    </div>
  );
};

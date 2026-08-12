import { useState } from 'react';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { ColumnDto, TaskDto } from '../../types';

interface ColumnProps {
  column: ColumnDto;
  tasks: TaskDto[];
  onTaskClick: (taskId: string) => void;
  onAddTask: (columnId: string) => void;
  onEditColumn: (column: ColumnDto) => void;
  onDeleteColumn: (columnId: string) => void;
}

export const Column = ({
  column,
  tasks,
  onTaskClick,
  onAddTask,
  onEditColumn,
  onDeleteColumn,
}: ColumnProps) => {
  const [showMenu, setShowMenu] = useState(false);

  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      className={`
        flex flex-col w-72 flex-shrink-0 bg-gray-100 rounded-xl
        transition-colors duration-200
        ${isOver ? 'bg-primary-50 ring-2 ring-primary-300' : ''}
      `}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-3 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-800 text-sm">{column.name}</h3>
          <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs font-medium rounded-full">
            {tasks.length}
          </span>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu((prev) => !prev)}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <MoreHorizontal size={15} />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-8 z-20 w-36 bg-white rounded-lg shadow-lg border border-gray-100 py-1">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onEditColumn(column);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Pencil size={13} />
                  Rename
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDeleteColumn(column.id);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tasks */}
      <div ref={setNodeRef} className="flex-1 px-2 pb-2 overflow-y-auto max-h-[calc(100vh-240px)]">
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task.id)}
              />
            ))}
          </div>
        </SortableContext>
      </div>

      {/* Add Task Button */}
      <div className="px-2 pb-2">
        <button
          onClick={() => onAddTask(column.id)}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <Plus size={15} />
          Add task
        </button>
      </div>
    </div>
  );
};

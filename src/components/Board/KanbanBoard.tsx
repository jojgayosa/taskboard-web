import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { Plus, Loader2 } from 'lucide-react';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { useBoardStore } from '../../stores/board.store';
import { ColumnDto, TaskDto } from '../../types';
import toast from 'react-hot-toast';

interface KanbanBoardProps {
  projectId: string;
  onTaskClick: (taskId: string) => void;
  onAddTask: (columnId: string) => void;
  onAddColumn: () => void;
  onEditColumn: (column: ColumnDto) => void;
}

export const KanbanBoard = ({
  projectId,
  onTaskClick,
  onAddTask,
  onAddColumn,
  onEditColumn,
}: KanbanBoardProps) => {
  const { columns, tasks, isLoading, deleteColumn, moveTask, reorderColumns } =
    useBoardStore();

  const [activeTask, setActiveTask] = useState<TaskDto | null>(null);
  const [activeColumn, setActiveColumn] = useState<ColumnDto | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;

    // Check if dragging a task
    for (const column of columns) {
      const columnTasks = tasks[column.id] || [];
      const task = columnTasks.find((t) => t.id === active.id);
      if (task) {
        setActiveTask(task);
        return;
      }
    }

    // Check if dragging a column
    const column = columns.find((c) => c.id === active.id);
    if (column) setActiveColumn(column);
  };

  const handleDragOver = (_event: DragOverEvent) => {
    // Real-time visual feedback handled by @dnd-kit automatically
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    setActiveColumn(null);

    if (!over) return;

    // ── Task drag ──────────────────────────────────────────────────────────
    if (activeTask) {
      const fromColumnId = activeTask.columnId;
      let toColumnId = over.id as string;

      // If dropped on a task, find its column
      if (!columns.find((c) => c.id === toColumnId)) {
        for (const column of columns) {
          const colTasks = tasks[column.id] || [];
          if (colTasks.find((t) => t.id === toColumnId)) {
            toColumnId = column.id;
            break;
          }
        }
      }

      if (fromColumnId !== toColumnId) {
        try {
          await moveTask(activeTask.id, fromColumnId, toColumnId);
        } catch {
          toast.error('Failed to move task');
        }
      }
      return;
    }

    // ── Column drag ────────────────────────────────────────────────────────
    if (activeColumn && active.id !== over.id) {
      const oldIndex = columns.findIndex((c) => c.id === active.id);
      const newIndex = columns.findIndex((c) => c.id === over.id);
      const reordered = arrayMove(columns, oldIndex, newIndex);

      try {
        await reorderColumns(projectId, reordered);
      } catch {
        toast.error('Failed to reorder columns');
      }
    }
  };

  const handleDeleteColumn = async (columnId: string) => {
    if (!confirm('Delete this column and all its tasks?')) return;
    try {
      await deleteColumn(projectId, columnId);
      toast.success('Column deleted');
    } catch {
      toast.error('Failed to delete column');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary-600" size={32} />
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 p-6 overflow-x-auto min-h-full">
        <SortableContext
          items={columns.map((c) => c.id)}
          strategy={horizontalListSortingStrategy}
        >
          {columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              tasks={tasks[column.id] || []}
              onTaskClick={onTaskClick}
              onAddTask={onAddTask}
              onEditColumn={onEditColumn}
              onDeleteColumn={handleDeleteColumn}
            />
          ))}
        </SortableContext>

        {/* Add Column Button */}
        <button
          onClick={onAddColumn}
          className="
            flex items-center gap-2 w-72 flex-shrink-0 h-12 px-4
            bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700
            rounded-xl border-2 border-dashed border-gray-300 hover:border-gray-400
            transition-all duration-200 text-sm font-medium
          "
        >
          <Plus size={16} />
          Add column
        </button>
      </div>

      {/* Drag overlay — shows while dragging */}
      <DragOverlay>
        {activeTask && (
          <div className="rotate-2 opacity-90">
            <TaskCard task={activeTask} onClick={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};

import { create } from 'zustand';
import { columnsApi } from '../api/columns.api';
import { tasksApi } from '../api/tasks.api';
import {
  ColumnDto,
  TaskDto,
  TaskDetailDto,
  CreateColumnRequest,
  UpdateColumnRequest,
  CreateTaskRequest,
  UpdateTaskRequest,
} from '../types';

interface BoardState {
  columns: ColumnDto[];
  tasks: Record<string, TaskDto[]>; // columnId -> tasks
  selectedTask: TaskDetailDto | null;
  isLoading: boolean;

  // Columns
  fetchColumns: (projectId: string) => Promise<void>;
  createColumn: (projectId: string, data: CreateColumnRequest) => Promise<void>;
  updateColumn: (projectId: string, columnId: string, data: UpdateColumnRequest) => Promise<void>;
  deleteColumn: (projectId: string, columnId: string) => Promise<void>;
  reorderColumns: (projectId: string, columns: ColumnDto[]) => Promise<void>;

  // Tasks
  fetchTasks: (columnId: string) => Promise<void>;
  fetchTaskDetail: (taskId: string) => Promise<void>;
  createTask: (data: CreateTaskRequest) => Promise<void>;
  updateTask: (taskId: string, data: UpdateTaskRequest) => Promise<void>;
  moveTask: (taskId: string, fromColumnId: string, toColumnId: string) => Promise<void>;
  deleteTask: (taskId: string, columnId: string) => Promise<void>;
  clearSelectedTask: () => void;
  clearBoard: () => void;
}

export const useBoardStore = create<BoardState>((set, get) => ({
  columns: [],
  tasks: {},
  selectedTask: null,
  isLoading: false,

  // ─── Columns ───────────────────────────────────────────────────────────────

  fetchColumns: async (projectId: string) => {
    set({ isLoading: true });
    try {
      const columns = await columnsApi.getByProject(projectId);
      set({ columns, isLoading: false });

      // Fetch tasks for all columns in parallel
      await Promise.all(columns.map((col) => get().fetchTasks(col.id)));
    } catch {
      set({ isLoading: false });
    }
  },

  createColumn: async (projectId: string, data: CreateColumnRequest) => {
    const column = await columnsApi.create(projectId, data);
    set((state) => ({
      columns: [...state.columns, column],
      tasks: { ...state.tasks, [column.id]: [] },
    }));
  },

  updateColumn: async (
    projectId: string,
    columnId: string,
    data: UpdateColumnRequest
  ) => {
    const updated = await columnsApi.update(projectId, columnId, data);
    set((state) => ({
      columns: state.columns.map((c) => (c.id === columnId ? updated : c)),
    }));
  },

  deleteColumn: async (projectId: string, columnId: string) => {
    await columnsApi.delete(projectId, columnId);
    set((state) => {
      const newTasks = { ...state.tasks };
      delete newTasks[columnId];
      return {
        columns: state.columns.filter((c) => c.id !== columnId),
        tasks: newTasks,
      };
    });
  },

  reorderColumns: async (projectId: string, reorderedColumns: ColumnDto[]) => {
    // Update UI immediately (optimistic update)
    set({ columns: reorderedColumns });

    // Send to backend
    const payload = reorderedColumns.map((col, index) => ({
      columnId: col.id,
      newOrder: index + 1,
    }));

    await columnsApi.reorder(projectId, payload);
  },

  // ─── Tasks ─────────────────────────────────────────────────────────────────

  fetchTasks: async (columnId: string) => {
    const tasks = await tasksApi.getByColumn(columnId);
    set((state) => ({
      tasks: { ...state.tasks, [columnId]: tasks },
    }));
  },

  fetchTaskDetail: async (taskId: string) => {
    const task = await tasksApi.getById(taskId);
    set({ selectedTask: task });
  },

  createTask: async (data: CreateTaskRequest) => {
    const task = await tasksApi.create(data);
    set((state) => ({
      tasks: {
        ...state.tasks,
        [data.columnId]: [...(state.tasks[data.columnId] || []), task],
      },
      // Update task count on column
      columns: state.columns.map((c) =>
        c.id === data.columnId
          ? { ...c, taskCount: c.taskCount + 1 }
          : c
      ),
    }));
  },

  updateTask: async (taskId: string, data: UpdateTaskRequest) => {
    const updated = await tasksApi.update(taskId, data);
    set((state) => {
      const newTasks = { ...state.tasks };
      for (const columnId in newTasks) {
        newTasks[columnId] = newTasks[columnId].map((t) =>
          t.id === taskId ? updated : t
        );
      }
      return { tasks: newTasks };
    });
  },

  moveTask: async (
    taskId: string,
    fromColumnId: string,
    toColumnId: string
  ) => {
    // Optimistic UI update first
    set((state) => {
      const task = state.tasks[fromColumnId]?.find((t) => t.id === taskId);
      if (!task) return state;

      const updatedTask = { ...task, columnId: toColumnId };

      return {
        tasks: {
          ...state.tasks,
          [fromColumnId]: state.tasks[fromColumnId].filter(
            (t) => t.id !== taskId
          ),
          [toColumnId]: [...(state.tasks[toColumnId] || []), updatedTask],
        },
        columns: state.columns.map((c) => {
          if (c.id === fromColumnId)
            return { ...c, taskCount: Math.max(0, c.taskCount - 1) };
          if (c.id === toColumnId) return { ...c, taskCount: c.taskCount + 1 };
          return c;
        }),
      };
    });

    // Then call API
    await tasksApi.move(taskId, { targetColumnId: toColumnId });
  },

  deleteTask: async (taskId: string, columnId: string) => {
    await tasksApi.delete(taskId);
    set((state) => ({
      tasks: {
        ...state.tasks,
        [columnId]: state.tasks[columnId].filter((t) => t.id !== taskId),
      },
      columns: state.columns.map((c) =>
        c.id === columnId
          ? { ...c, taskCount: Math.max(0, c.taskCount - 1) }
          : c
      ),
    }));
  },

  clearSelectedTask: () => set({ selectedTask: null }),
  clearBoard: () => set({ columns: [], tasks: {}, selectedTask: null }),
}));

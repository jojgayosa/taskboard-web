// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  username: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// ─── Projects ────────────────────────────────────────────────────────────────

export interface ProjectDto {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  createdDate: string;
}

export interface ProjectDetailDto {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  createdDate: string;
  memberCount: number;
  columns: ColumnDto[];
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
}

export interface UpdateProjectRequest {
  id: string;
  name: string;
  description?: string;
}

// ─── Columns ─────────────────────────────────────────────────────────────────

export interface ColumnDto {
  id: string;
  projectId: string;
  name: string;
  order: number;
  taskCount: number;
}

export interface CreateColumnRequest {
  name: string;
}

export interface UpdateColumnRequest {
  name: string;
}

export interface ReorderColumnDto {
  columnId: string;
  newOrder: number;
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export enum Priority {
  Low = 0,
  Medium = 1,
  High = 2,
  Urgent = 3,
}

export interface TaskDto {
  id: string;
  columnId: string;
  title: string;
  description: string | null;
  priority: Priority;
  dueDate: string | null;
  assignedUserId: string | null;
  assignedUsername: string | null;
  commentCount: number;
  createdDate: string;
}

export interface TaskDetailDto {
  id: string;
  columnId: string;
  columnName: string;
  title: string;
  description: string | null;
  priority: Priority;
  dueDate: string | null;
  assignedUserId: string | null;
  assignedUsername: string | null;
  createdDate: string;
  comments: CommentDto[];
  activityLogs: ActivityLogDto[];
}

export interface CreateTaskRequest {
  columnId: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string;
  assignedUserId?: string;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string;
  assignedUserId?: string;
}

export interface MoveTaskRequest {
  targetColumnId: string;
}

// ─── Comments ────────────────────────────────────────────────────────────────

export interface CommentDto {
  id: string;
  taskId: string;
  userId: string;
  username: string;
  message: string;
  createdDate: string;
}

export interface CreateCommentRequest {
  taskId: string;
  message: string;
}

export interface UpdateCommentRequest {
  message: string;
}

// ─── Members ─────────────────────────────────────────────────────────────────

export enum ProjectRole {
  Member = 0,
  Owner = 1,
}

export interface MemberDto {
  userId: string;
  username: string;
  email: string;
  role: ProjectRole;
  joinedDate: string;
}

export interface AddMemberRequest {
  userId: string;
  role: ProjectRole;
}

export interface UpdateRoleRequest {
  newRole: ProjectRole;
}

// ─── Activity ────────────────────────────────────────────────────────────────

export interface ActivityLogDto {
  id: string;
  action: string;
  createdBy: string;
  createdDate: string;
}

// ─── API Response ────────────────────────────────────────────────────────────

export interface ApiError {
  errors: string[];
  statusCode: number;
}

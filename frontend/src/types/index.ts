// Tipe data inti yang diselaraskan 100% dengan kontrak REST API backend Express + Prisma

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TaskLogAction = 'CREATED' | 'STATUS_CHANGED';
export type TaskSortBy = 'dueDate' | 'priority' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface CategorySummary {
  id: string;
  name: string;
  color: string | null;
}

export interface Category extends CategorySummary {
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskLog {
  id: string;
  taskId: string;
  userId: string;
  action: TaskLogAction;
  previousStatus: TaskStatus | null;
  newStatus: TaskStatus;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  categoryId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  category: CategorySummary | null;
}

export interface TaskDetail extends Task {
  logs: TaskLog[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

// Format respons standar dari backend
export interface ApiResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiMessageResponse {
  success: true;
  message: string;
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

// Payload request untuk Auth, Category, dan Task
export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CreateCategoryPayload {
  name: string;
  color?: string | null;
}

export interface UpdateCategoryPayload {
  name?: string;
  color?: string | null;
}

export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  categoryId?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  categoryId?: string | null;
}

export interface TaskQueryParams {
  search?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  categoryId?: string;
  sortBy?: TaskSortBy;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

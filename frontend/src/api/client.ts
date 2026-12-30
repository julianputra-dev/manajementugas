import axios from 'axios';
import type {
  ApiErrorResponse,
  ApiMessageResponse,
  ApiResponse,
  Category,
  CreateCategoryPayload,
  CreateTaskPayload,
  LoginPayload,
  PaginatedResponse,
  RegisterPayload,
  Task,
  TaskDetail,
  TaskQueryParams,
  UpdateCategoryPayload,
  UpdateTaskPayload,
  User,
} from '../types';

// withCredentials: true wajib agar HTTP-Only Cookie JWT terkirim otomatis pada request CORS
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export const extractApiError = (error: unknown): ApiErrorResponse => {
  if (axios.isAxiosError<ApiErrorResponse>(error) && error.response?.data) {
    return {
      success: false,
      message: error.response.data.message || 'Terjadi kesalahan pada server',
      errors: error.response.data.errors,
    };
  }
  return {
    success: false,
    message: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
  };
};

export const registerUser = async (payload: RegisterPayload): Promise<ApiResponse<User>> =>
  (await apiClient.post<ApiResponse<User>>('/auth/register', payload)).data;

export const loginUser = async (payload: LoginPayload): Promise<ApiResponse<User>> =>
  (await apiClient.post<ApiResponse<User>>('/auth/login', payload)).data;

export const logoutUser = async (): Promise<ApiMessageResponse> =>
  (await apiClient.post<ApiMessageResponse>('/auth/logout')).data;

export const fetchCurrentUser = async (): Promise<User> =>
  (await apiClient.get<ApiResponse<User>>('/auth/me')).data.data;

export const fetchCategories = async (): Promise<Category[]> =>
  (await apiClient.get<ApiResponse<Category[]>>('/categories')).data.data;

export const createCategory = async (
  payload: CreateCategoryPayload
): Promise<ApiResponse<Category>> =>
  (await apiClient.post<ApiResponse<Category>>('/categories', payload)).data;

export const updateCategory = async (
  id: string,
  payload: UpdateCategoryPayload
): Promise<ApiResponse<Category>> =>
  (await apiClient.patch<ApiResponse<Category>>(`/categories/${id}`, payload)).data;

export const deleteCategory = async (id: string): Promise<ApiMessageResponse> =>
  (await apiClient.delete<ApiMessageResponse>(`/categories/${id}`)).data;

export const fetchTasks = async (params: TaskQueryParams): Promise<PaginatedResponse<Task>> => {
  const cleanParams = Object.fromEntries(
    Object.entries(params)
      .map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
      .filter(([, v]) => v !== '' && v !== undefined && v !== null)
  );

  return (await apiClient.get<PaginatedResponse<Task>>('/tasks', { params: cleanParams })).data;
};

export const fetchTaskDetail = async (id: string): Promise<TaskDetail> =>
  (await apiClient.get<ApiResponse<TaskDetail>>(`/tasks/${id}`)).data.data;

export const createTask = async (payload: CreateTaskPayload): Promise<ApiResponse<Task>> =>
  (await apiClient.post<ApiResponse<Task>>('/tasks', payload)).data;

export const updateTask = async (
  id: string,
  payload: UpdateTaskPayload
): Promise<ApiResponse<Task>> =>
  (await apiClient.patch<ApiResponse<Task>>(`/tasks/${id}`, payload)).data;

export const deleteTask = async (id: string): Promise<ApiMessageResponse> =>
  (await apiClient.delete<ApiMessageResponse>(`/tasks/${id}`)).data;

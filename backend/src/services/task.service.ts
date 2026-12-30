import { Task, TaskStatus } from '@prisma/client';
import * as categoryRepository from '../repositories/category.repository';
import * as taskRepository from '../repositories/task.repository';
import { AppError } from '../utils/appError';
import { CreateTaskInput, TaskQueryInput, UpdateTaskInput } from '../validators/schemas';

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedTasksResult {
  tasks: taskRepository.TaskWithCategory[];
  meta: PaginationMeta;
}

// Pastikan kategori valid (404) dan dimiliki user aktif (anti-IDOR 403)
const assertCategoryOwnership = async (userId: string, categoryId: string): Promise<void> => {
  const category = await categoryRepository.findCategoryById(categoryId);
  if (!category) throw new AppError(404, 'Kategori tidak ditemukan');
  if (category.userId !== userId) {
    throw new AppError(403, 'Anda tidak memiliki izin untuk menggunakan kategori ini');
  }
};

// Pastikan tugas ada (404) dan dimiliki user aktif (anti-IDOR 403)
const assertTaskOwnership = async (
  userId: string,
  taskId: string,
  forbiddenMessage: string
): Promise<Task> => {
  const task = await taskRepository.findTaskById(taskId);
  if (!task) throw new AppError(404, 'Tugas tidak ditemukan');
  if (task.userId !== userId) throw new AppError(403, forbiddenMessage);
  return task;
};

export const getTasks = async (
  userId: string,
  query: TaskQueryInput
): Promise<PaginatedTasksResult> => {
  const { tasks, totalItems } = await taskRepository.findTasks(userId, query);
  return {
    tasks,
    meta: {
      page: query.page,
      limit: query.limit,
      totalItems,
      totalPages: Math.ceil(totalItems / query.limit),
    },
  };
};

export const getTaskDetail = async (
  userId: string,
  taskId: string
): Promise<taskRepository.TaskWithDetails> => {
  const task = await taskRepository.findTaskByIdWithLogs(taskId);
  if (!task) throw new AppError(404, 'Tugas tidak ditemukan');
  if (task.userId !== userId) {
    throw new AppError(403, 'Anda tidak memiliki izin untuk melihat tugas ini');
  }
  return task;
};

export const createTask = async (
  userId: string,
  input: CreateTaskInput
): Promise<taskRepository.TaskWithCategory> => {
  if (input.categoryId) {
    await assertCategoryOwnership(userId, input.categoryId);
  }

  return taskRepository.createTaskWithLog(userId, {
    title: input.title,
    description: input.description ?? null,
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
    categoryId: input.categoryId ?? null,
  });
};

export const updateTask = async (
  userId: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<taskRepository.TaskWithCategory> => {
  const existingTask = await assertTaskOwnership(
    userId,
    taskId,
    'Anda tidak memiliki izin untuk mengubah tugas ini'
  );

  if (input.categoryId) {
    await assertCategoryOwnership(userId, input.categoryId);
  }

  const statusChange: taskRepository.TaskStatusChange | undefined =
    input.status !== undefined && input.status !== existingTask.status
      ? {
          previousStatus: existingTask.status as TaskStatus,
          newStatus: input.status as TaskStatus,
        }
      : undefined;

  const updateData: taskRepository.UpdateTaskRepoData = {
    ...(input.title !== undefined && { title: input.title }),
    ...(input.description !== undefined && { description: input.description }),
    ...(input.status !== undefined && { status: input.status }),
    ...(input.priority !== undefined && { priority: input.priority }),
    ...(input.dueDate !== undefined && { dueDate: input.dueDate ? new Date(input.dueDate) : null }),
    ...(input.categoryId !== undefined && { categoryId: input.categoryId }),
  };

  return taskRepository.updateTaskWithLog(taskId, userId, updateData, statusChange);
};

export const deleteTask = async (userId: string, taskId: string): Promise<void> => {
  await assertTaskOwnership(userId, taskId, 'Anda tidak memiliki izin untuk menghapus tugas ini');
  await taskRepository.deleteTask(taskId);
};

import { Prisma, Task, TaskLogAction, TaskPriority, TaskStatus } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { TaskQueryInput } from '../validators/schemas';

const categorySummarySelect = { id: true, name: true, color: true } as const;
const txOptions = { maxWait: 10000, timeout: 15000 };

export type TaskWithCategory = Prisma.TaskGetPayload<{
  include: { category: { select: typeof categorySummarySelect } };
}>;

export type TaskWithDetails = Prisma.TaskGetPayload<{
  include: {
    category: { select: typeof categorySummarySelect };
    logs: true;
  };
}>;

export interface CreateTaskRepoData {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  categoryId: string | null;
}

export interface UpdateTaskRepoData {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
  categoryId?: string | null;
}

export interface TaskStatusChange {
  previousStatus: TaskStatus;
  newStatus: TaskStatus;
}

export const findTasks = async (
  userId: string,
  query: TaskQueryInput
): Promise<{ tasks: TaskWithCategory[]; totalItems: number }> => {
  const where: Prisma.TaskWhereInput = {
    userId,
    ...(query.status && { status: query.status }),
    ...(query.priority && { priority: query.priority }),
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(query.search && { title: { contains: query.search, mode: 'insensitive' } }),
  };

  const orderBy: Prisma.TaskOrderByWithRelationInput[] =
    query.sortBy === 'createdAt'
      ? [{ createdAt: query.sortOrder }]
      : [{ [query.sortBy]: query.sortOrder }, { createdAt: 'desc' }];

  const [tasks, totalItems] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      include: { category: { select: categorySummarySelect } },
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, totalItems };
};

export const findTaskByIdWithLogs = (taskId: string): Promise<TaskWithDetails | null> =>
  prisma.task.findUnique({
    where: { id: taskId },
    include: {
      category: { select: categorySummarySelect },
      logs: { orderBy: { createdAt: 'desc' } },
    },
  });

export const findTaskById = (taskId: string): Promise<Task | null> =>
  prisma.task.findUnique({ where: { id: taskId } });

// Simpan tugas dan catat log CREATED dalam satu transaksi atomik
export const createTaskWithLog = (
  userId: string,
  data: CreateTaskRepoData
): Promise<TaskWithCategory> =>
  prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: { userId, ...data },
      include: { category: { select: categorySummarySelect } },
    });

    await tx.taskLog.create({
      data: {
        taskId: task.id,
        userId,
        action: TaskLogAction.CREATED,
        previousStatus: null,
        newStatus: task.status,
      },
    });

    return task;
  }, txOptions);

// Perbarui tugas sekaligus catat log STATUS_CHANGED bila status berubah
export const updateTaskWithLog = (
  taskId: string,
  userId: string,
  data: UpdateTaskRepoData,
  statusChange?: TaskStatusChange
): Promise<TaskWithCategory> =>
  prisma.$transaction(async (tx) => {
    const task = await tx.task.update({
      where: { id: taskId },
      data,
      include: { category: { select: categorySummarySelect } },
    });

    if (statusChange) {
      await tx.taskLog.create({
        data: {
          taskId,
          userId,
          action: TaskLogAction.STATUS_CHANGED,
          previousStatus: statusChange.previousStatus,
          newStatus: statusChange.newStatus,
        },
      });
    }

    return task;
  }, txOptions);

export const deleteTask = (taskId: string): Promise<Task> =>
  prisma.task.delete({ where: { id: taskId } });

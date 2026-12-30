import * as taskService from '../services/task.service';
import { asyncHandler, getAuthUserId } from '../utils/asyncHandler';
import {
  createTaskSchema,
  idParamSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/schemas';

export const getTasks = asyncHandler(async (req, res) => {
  const query = taskQuerySchema.parse(req.query);
  const { tasks, meta } = await taskService.getTasks(getAuthUserId(req), query);

  res.status(200).json({ success: true, data: tasks, meta });
});

export const getTaskDetail = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const task = await taskService.getTaskDetail(getAuthUserId(req), id);

  res.status(200).json({ success: true, data: task });
});

export const createTask = asyncHandler(async (req, res) => {
  const input = createTaskSchema.parse(req.body);
  const task = await taskService.createTask(getAuthUserId(req), input);

  res.status(201).json({ success: true, message: 'Tugas berhasil dibuat', data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const input = updateTaskSchema.parse(req.body);
  const task = await taskService.updateTask(getAuthUserId(req), id, input);

  res.status(200).json({ success: true, message: 'Tugas berhasil diperbarui', data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await taskService.deleteTask(getAuthUserId(req), id);

  res.status(200).json({ success: true, message: 'Tugas berhasil dihapus' });
});

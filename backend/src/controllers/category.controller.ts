import * as categoryService from '../services/category.service';
import { asyncHandler, getAuthUserId } from '../utils/asyncHandler';
import {
  createCategorySchema,
  idParamSchema,
  updateCategorySchema,
} from '../validators/schemas';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getCategories(getAuthUserId(req));
  res.status(200).json({ success: true, data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const input = createCategorySchema.parse(req.body);
  const category = await categoryService.createCategory(getAuthUserId(req), input);

  res.status(201).json({ success: true, message: 'Kategori berhasil dibuat', data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const input = updateCategorySchema.parse(req.body);
  const category = await categoryService.updateCategory(getAuthUserId(req), id, input);

  res.status(200).json({ success: true, message: 'Kategori berhasil diperbarui', data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await categoryService.deleteCategory(getAuthUserId(req), id);

  res.status(200).json({ success: true, message: 'Kategori berhasil dihapus' });
});

import { Category, Prisma } from '@prisma/client';
import * as categoryRepository from '../repositories/category.repository';
import { AppError } from '../utils/appError';
import { CreateCategoryInput, UpdateCategoryInput } from '../validators/schemas';

const rethrowDuplicateName = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw new AppError(409, 'Nama kategori sudah digunakan');
  }
  throw error;
};

// Validasi keberadaan (404) dan kepemilikan kategori (anti-IDOR 403)
const assertCategoryOwner = async (
  userId: string,
  categoryId: string,
  forbiddenMessage: string
): Promise<Category> => {
  const category = await categoryRepository.findCategoryById(categoryId);
  if (!category) throw new AppError(404, 'Kategori tidak ditemukan');
  if (category.userId !== userId) throw new AppError(403, forbiddenMessage);
  return category;
};

export const getCategories = (userId: string): Promise<Category[]> =>
  categoryRepository.findCategoriesByUserId(userId);

export const createCategory = async (
  userId: string,
  input: CreateCategoryInput
): Promise<Category> => {
  try {
    return await categoryRepository.createCategory({
      userId,
      name: input.name,
      color: input.color,
    });
  } catch (error) {
    return rethrowDuplicateName(error);
  }
};

export const updateCategory = async (
  userId: string,
  categoryId: string,
  input: UpdateCategoryInput
): Promise<Category> => {
  await assertCategoryOwner(userId, categoryId, 'Anda tidak memiliki izin untuk mengubah kategori ini');

  try {
    return await categoryRepository.updateCategory(categoryId, {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.color !== undefined && { color: input.color }),
    });
  } catch (error) {
    return rethrowDuplicateName(error);
  }
};

export const deleteCategory = async (userId: string, categoryId: string): Promise<void> => {
  await assertCategoryOwner(userId, categoryId, 'Anda tidak memiliki izin untuk menghapus kategori ini');
  await categoryRepository.deleteCategory(categoryId);
};

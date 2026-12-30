import { Category } from '@prisma/client';
import { prisma } from '../utils/prisma';

export interface CreateCategoryData {
  userId: string;
  name: string;
  color?: string | null;
}

export interface UpdateCategoryData {
  name?: string;
  color?: string | null;
}

export const findCategoriesByUserId = (userId: string): Promise<Category[]> =>
  prisma.category.findMany({ where: { userId }, orderBy: { name: 'asc' } });

export const findCategoryById = (id: string): Promise<Category | null> =>
  prisma.category.findUnique({ where: { id } });

export const createCategory = (data: CreateCategoryData): Promise<Category> =>
  prisma.category.create({
    data: {
      userId: data.userId,
      name: data.name,
      color: data.color ?? null,
    },
  });

export const updateCategory = (id: string, data: UpdateCategoryData): Promise<Category> =>
  prisma.category.update({ where: { id }, data });

export const deleteCategory = (id: string): Promise<Category> =>
  prisma.category.delete({ where: { id } });

import { User } from '@prisma/client';
import { prisma } from '../utils/prisma';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
} as const;

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export const findUserByEmail = (email: string): Promise<User | null> =>
  prisma.user.findUnique({ where: { email } });

export const findUserById = (id: string): Promise<SafeUser | null> =>
  prisma.user.findUnique({ where: { id }, select: safeUserSelect });

export const createUser = (data: CreateUserData): Promise<SafeUser> =>
  prisma.user.create({ data, select: safeUserSelect });

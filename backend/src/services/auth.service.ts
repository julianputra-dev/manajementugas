import bcrypt from 'bcryptjs';
import {
  createUser,
  findUserByEmail,
  findUserById,
  SafeUser,
} from '../repositories/user.repository';
import { AppError } from '../utils/appError';
import { signToken } from '../utils/jwt';
import { LoginInput, RegisterInput } from '../validators/schemas';

const SALT_ROUNDS = 10;

export interface AuthResult {
  user: SafeUser;
  token: string;
}

export const register = async (input: RegisterInput): Promise<AuthResult> => {
  const existingUser = await findUserByEmail(input.email);
  if (existingUser) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await createUser({ name: input.name, email: input.email, passwordHash });

  return { user, token: signToken({ userId: user.id }) };
};

export const login = async (input: LoginInput): Promise<AuthResult> => {
  const user = await findUserByEmail(input.email);
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, 'Email atau password salah');
  }

  return {
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
    token: signToken({ userId: user.id }),
  };
};

export const getCurrentUser = async (userId: string): Promise<SafeUser> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(401, 'Pengguna tidak ditemukan atau sesi tidak valid');
  }
  return user;
};

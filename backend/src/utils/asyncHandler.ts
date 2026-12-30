import { NextFunction, Request, Response } from 'express';
import { AppError } from './appError';

type RouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<void> | void;

export const asyncHandler =
  (fn: RouteHandler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

export const getAuthUserId = (req: Request): string => {
  const userId = req.user?.userId;
  if (!userId) {
    throw new AppError(401, 'Tidak terautentikasi. Silakan login terlebih dahulu.');
  }
  return userId;
};

import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/appError';
import { verifyToken } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: { userId: string };
    }
  }
}

// Verifikasi JWT dari HTTP-Only Cookie `token` lalu simpan userId ke req.user
export const authMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const token = req.cookies?.token as string | undefined;
  if (!token) {
    return next(new AppError(401, 'Tidak terautentikasi. Silakan login terlebih dahulu.'));
  }

  try {
    req.user = { userId: verifyToken(token).userId };
    next();
  } catch {
    next(new AppError(401, 'Token tidak valid atau sesi telah berakhir. Silakan login kembali.'));
  }
};

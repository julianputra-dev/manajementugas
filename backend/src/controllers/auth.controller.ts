import { CookieOptions, Response } from 'express';
import * as authService from '../services/auth.service';
import { asyncHandler, getAuthUserId } from '../utils/asyncHandler';
import { loginSchema, registerSchema } from '../validators/schemas';

const AUTH_COOKIE_NAME = 'token';
const DEFAULT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const UNIT_MS: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

const parseExpiresInToMs = (expiresIn: string): number => {
  const match = /^(\d+)([smhd])$/i.exec(expiresIn.trim());
  if (match) return Number(match[1]) * UNIT_MS[match[2].toLowerCase()];

  const seconds = Number(expiresIn);
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : DEFAULT_MAX_AGE_MS;
};

// Opsi HTTP-Only Cookie konsisten untuk setCookie dan clearCookie
const getBaseCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

const setAuthCookie = (res: Response, token: string): void => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getBaseCookieOptions(),
    maxAge: parseExpiresInToMs(process.env.JWT_EXPIRES_IN || '7d'),
  });
};

export const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const { user, token } = await authService.register(input);
  setAuthCookie(res, token);

  res.status(201).json({ success: true, message: 'Registrasi akun berhasil', data: user });
});

export const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const { user, token } = await authService.login(input);
  setAuthCookie(res, token);

  res.status(200).json({ success: true, message: 'Login berhasil', data: user });
});

export const logout = asyncHandler((_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getBaseCookieOptions());
  res.status(200).json({ success: true, message: 'Logout berhasil' });
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(getAuthUserId(req));
  res.status(200).json({ success: true, data: user });
});

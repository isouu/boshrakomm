import type { NextFunction, Request, Response } from 'express';
import { findValidAdminSession } from '../db/repository.ts';
import {
  clearAdminSessionCookie,
  getAdminSessionCookie,
  hashOpaqueToken,
  verifySameOriginAndCsrfHeader,
} from '../lib/adminAuth.ts';

export interface AuthRequest extends Request {
  adminSession?: {
    sessionId: string;
    credentialId: string;
    role: string;
    tokenVersion: number;
  };
  userRole?: string;
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const requireCsrfProtection = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }
  if (!verifySameOriginAndCsrfHeader(req)) {
    res.status(403).json({ error: 'تم رفض الطلب لأسباب أمنية.' });
    return;
  }
  next();
};

export const requireAdminSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (MUTATING_METHODS.has(req.method.toUpperCase()) && !verifySameOriginAndCsrfHeader(req)) {
    res.status(403).json({ error: 'تم رفض الطلب لأسباب أمنية.' });
    return;
  }

  const rawToken = getAdminSessionCookie(req);
  if (!rawToken) {
    res.status(401).json({ error: 'يرجى تسجيل الدخول للوصول إلى لوحة الإدارة.' });
    return;
  }

  try {
    const tokenHash = hashOpaqueToken(rawToken);
    const session = await findValidAdminSession(tokenHash);
    if (!session || session.role !== 'admin') {
      clearAdminSessionCookie(res);
      res.status(401).json({ error: 'انتهت الجلسة، يرجى تسجيل الدخول مجدداً.' });
      return;
    }

    req.adminSession = session;
    req.userRole = session.role;
    next();
  } catch (error) {
    console.error('[Auth] Session verification failed:', error instanceof Error ? error.message : 'Error');
    res.status(500).json({ error: 'تعذّر التحقق من الجلسة حالياً.' });
  }
};

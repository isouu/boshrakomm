import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';

export const ADMIN_SESSION_COOKIE = 'bosh_admin_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const MAX_FAILED_ATTEMPTS = 3;
export const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const BCRYPT_COST = 12;

// Precomputed valid bcrypt hash used strictly to equalize timing when no admin row exists yet.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10);

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_COST);
}

export async function verifyPassword(plain: string, storedHash: string | null): Promise<boolean> {
  if (!plain || typeof plain !== 'string') return false;
  const target = storedHash && storedHash.length > 0 ? storedHash : DUMMY_HASH;
  const matched = await bcrypt.compare(plain, target);
  return Boolean(storedHash && matched);
}

export const MIN_REQUIRED_PASSWORD_LENGTH = 8;

export function validateStrongPassword(password: string): string | null {
  if (typeof password !== 'string' || password.length < MIN_REQUIRED_PASSWORD_LENGTH) {
    return `يجب أن تتكون كلمة المرور من ${MIN_REQUIRED_PASSWORD_LENGTH} أحرف على الأقل.`;
  }
  if (password.length > 128) {
    return 'كلمة المرور طويلة جداً (الحد الأقصى 128 حرفاً).';
  }
  return null;
}

export function getPasswordRecommendationWarnings(password: string): string[] {
  const warnings: string[] = [];
  if (password.length < 12) warnings.push('length_12');
  if (!/[A-Z]/.test(password)) warnings.push('uppercase');
  if (!/[a-z]/.test(password)) warnings.push('lowercase');
  if (!/\d/.test(password)) warnings.push('number');
  if (!/[^A-Za-z0-9\s]/.test(password)) warnings.push('symbol');
  return warnings;
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashOpaqueToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hashClientIp(req: Request): string {
  const rawIp =
    (typeof req.ip === 'string' && req.ip) ||
    req.socket?.remoteAddress ||
    'unknown';
  return crypto.createHash('sha256').update(`bosh-ip:${rawIp}`).digest('hex');
}

export function getProgressiveDelayMs(failedCount: number): number {
  if (failedCount <= 0) return 0;
  if (failedCount === 1) return 350;
  if (failedCount === 2) return 750;
  if (failedCount === 3) return 1400;
  return 2200;
}

export function sleep(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function parseCookieHeader(header: string | undefined, name: string): string | null {
  if (!header) return null;
  const parts = header.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eqIdx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function getAdminSessionCookie(req: Request): string | null {
  return parseCookieHeader(req.headers.cookie, ADMIN_SESSION_COOKIE);
}

export function setAdminSessionCookie(res: Response, token: string): void {
  const maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000);
  const encoded = encodeURIComponent(token);
  // Emit directly with HttpOnly; Secure; SameSite=None; Partitioned for iframe compatibility and strict security
  res.append(
    'Set-Cookie',
    `${ADMIN_SESSION_COOKIE}=${encoded}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

export function clearAdminSessionCookie(res: Response): void {
  res.append(
    'Set-Cookie',
    `${ADMIN_SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

export function getAllowedCorsOrigins(): Set<string> {
  const allowed = new Set<string>();
  const rawList = [
    process.env['CORS_ORIGIN'],
    process.env['ALLOWED_ORIGINS'],
  ]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(',');

  for (const entry of rawList.split(',')) {
    const trimmed = entry.trim().replace(/\/+$/, '');
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        allowed.add(parsed.origin.toLowerCase());
      }
    } catch {
      // Ignore invalid origin entries
    }
  }

  for (const vercelHost of [
    process.env['VERCEL_URL'],
    process.env['VERCEL_BRANCH_URL'],
    process.env['VERCEL_PROJECT_PRODUCTION_URL'],
  ]) {
    const host = vercelHost?.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (host) {
      allowed.add(`https://${host.toLowerCase()}`);
    }
  }

  return allowed;
}

export function isOriginAllowedForRequest(req: Request, origin: string): boolean {
  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  const originHost = originUrl.host.toLowerCase();
  const originNormalized = originUrl.origin.toLowerCase();

  const forwardedHostRaw = req.headers['x-forwarded-host'];
  const forwardedHost = (
    Array.isArray(forwardedHostRaw) ? forwardedHostRaw[0] : forwardedHostRaw
  )
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  const host = req.headers.host?.trim().toLowerCase();

  if ((forwardedHost && originHost === forwardedHost) || (host && originHost === host)) {
    return true;
  }

  return getAllowedCorsOrigins().has(originNormalized);
}

export function verifySameOriginAndCsrfHeader(req: Request): boolean {
  const requestedWith = req.headers['x-requested-with'];
  if (typeof requestedWith !== 'string' || requestedWith.toLowerCase() !== 'xmlhttprequest') {
    return false;
  }

  const origin = req.headers.origin;
  if (!origin) {
    // Allow same-origin CLI/non-browser calls only when custom header is already present
    return true;
  }

  return isOriginAllowedForRequest(req, origin);
}

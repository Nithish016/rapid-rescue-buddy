import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { JwtPayload, PublicUser } from './types.js';

const DEV_FALLBACK_SECRET = 'rapid-rescue-dev-jwt-secret-set-JWT_SECRET-in-vercel';

export function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || DEV_FALLBACK_SECRET;
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signJwt(
  user: Pick<PublicUser, 'id' | 'email' | 'name' | 'role'>,
  expiresInSeconds = 60 * 60 * 24 * 7
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iat: now,
    exp: now + expiresInSeconds,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${encodedPayload}`;
  const signature = createHmac('sha256', getJwtSecret())
    .update(signingInput)
    .digest('base64url');

  return `${signingInput}.${signature}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, encodedPayload, signature] = parts;
  if (!header || !encodedPayload || !signature) return null;

  try {
    const signingInput = `${header}.${encodedPayload}`;
    const expectedSig = createHmac('sha256', getJwtSecret())
      .update(signingInput)
      .digest('base64url');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsedHeader = JSON.parse(base64UrlDecode(header)) as { alg?: string; typ?: string };
    if (parsedHeader.alg !== 'HS256') return null;

    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.role || !payload.exp || payload.exp < now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string, fixedSalt?: string): string {
  const salt = fixedSalt ?? randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function signCookiePayload<T>(data: T): string {
  const encoded = base64UrlEncode(JSON.stringify(data));
  const sig = createHmac('sha256', getJwtSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyCookiePayload<T>(rawValue: string | undefined): T | null {
  if (!rawValue) return null;
  const dotIdx = rawValue.lastIndexOf('.');
  if (dotIdx <= 0) return null;

  const encoded = rawValue.slice(0, dotIdx);
  const sig = rawValue.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  try {
    const expectedSig = createHmac('sha256', getJwtSecret()).update(encoded).digest('base64url');
    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    return JSON.parse(base64UrlDecode(encoded)) as T;
  } catch {
    return null;
  }
}

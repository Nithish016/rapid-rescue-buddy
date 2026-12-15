import { randomUUID } from 'node:crypto';
import {
  handlePreflightAndMethod,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/http.js';
import { hashPassword, signJwt, verifyPassword } from '../_lib/jwt.js';
import { findUserByEmail, saveNewUser, toPublicUser } from '../_lib/store.js';
import type { StoredUser, UserRole } from '../_lib/types.js';

interface LoginBody {
  email?: string;
  password?: string;
  role?: UserRole;
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'User';
  const words = local
    .split(/[._-]+/)
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  return words.length > 0 ? words.join(' ') : 'Rapid Rescue User';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!handlePreflightAndMethod(req, res, ['POST'])) return;

  try {
    const body = await readJsonBody<LoginBody>(req);
    const email = body.email?.trim().toLowerCase() ?? '';
    const password = body.password ?? '';
    const expectedRole = body.role;

    if (!email || !password) {
      return sendJson(res, 400, { error: 'Email and password are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }

    if (expectedRole && expectedRole !== 'customer' && expectedRole !== 'provider') {
      return sendJson(res, 400, { error: 'Invalid login portal role.' });
    }

    let user = findUserByEmail(req, email);

    if (user) {
      if (!verifyPassword(password, user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid password for this account.' });
      }

      if (expectedRole && user.role !== expectedRole) {
        const targetPortal = user.role === 'customer' ? 'Customer Login' : 'Service Provider Login';
        return sendJson(res, 403, {
          error: `This account is registered as a ${user.role}. Please sign in via ${targetPortal}.`,
          actualRole: user.role,
        });
      }
    } else {
      // Auto-provision new accounts on login so any valid email & password works immediately
      const role: UserRole = expectedRole === 'provider' ? 'provider' : 'customer';
      const createdUser: StoredUser = {
        id: `${role === 'provider' ? 'prov' : 'cust'}-${randomUUID().slice(0, 8)}`,
        name: deriveNameFromEmail(email),
        email,
        phone: '+91 98765 00000',
        role,
        vehicleInfo: role === 'provider' ? 'Rescue Utility Van' : 'Personal Vehicle',
        ...(role === 'provider'
          ? {
              serviceArea: 'Hyderabad Metro',
              specialties: ['Fuel Delivery', 'Mechanic', 'Battery Jump'],
              rating: 5.0,
              isAvailable: true,
            }
          : {}),
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(password),
      };
      saveNewUser(req, res, createdUser);
      user = createdUser;
    }

    const publicUser = toPublicUser(user);
    const token = signJwt(publicUser);

    return sendJson(res, 200, {
      token,
      tokenType: 'Bearer',
      expiresIn: 60 * 60 * 24 * 7,
      user: publicUser,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to process login request.';
    return sendJson(res, 400, { error: message });
  }
}

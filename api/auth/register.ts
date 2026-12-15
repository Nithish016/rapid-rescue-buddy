import { randomUUID } from 'node:crypto';
import {
  handlePreflightAndMethod,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/http.js';
import { hashPassword, signJwt } from '../_lib/jwt.js';
import { findUserByEmail, saveNewUser, toPublicUser } from '../_lib/store.js';
import type { StoredUser, UserRole } from '../_lib/types.js';

interface RegisterBody {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  role?: UserRole;
  vehicleInfo?: string;
  serviceArea?: string;
  specialties?: string[];
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!handlePreflightAndMethod(req, res, ['POST'])) return;

  try {
    const body = await readJsonBody<RegisterBody>(req);
    const name = body.name?.trim() ?? '';
    const email = body.email?.trim().toLowerCase() ?? '';
    const phone = body.phone?.trim() ?? '';
    const password = body.password ?? '';
    const role: UserRole = body.role === 'provider' ? 'provider' : 'customer';

    if (!name || !email || !phone || !password) {
      return sendJson(res, 400, { error: 'Name, email, phone, and password are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' });
    }

    if (password.length < 1) {
      return sendJson(res, 400, { error: 'Password is required.' });
    }

    if (findUserByEmail(req, email)) {
      return sendJson(res, 409, { error: 'An account with this email already exists.' });
    }

    const newUser: StoredUser = {
      id: `${role === 'provider' ? 'prov' : 'cust'}-${randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      role,
      vehicleInfo: body.vehicleInfo?.trim() || (role === 'provider' ? 'Rescue Utility Van' : 'Personal Vehicle'),
      ...(role === 'provider'
        ? {
            serviceArea: body.serviceArea?.trim() || 'Hyderabad Metro',
            specialties:
              Array.isArray(body.specialties) && body.specialties.length > 0
                ? body.specialties
                : ['Fuel Delivery', 'Mechanic', 'Battery Jump'],
            rating: 5.0,
            isAvailable: true,
          }
        : {}),
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };

    saveNewUser(req, res, newUser);

    const publicUser = toPublicUser(newUser);
    const token = signJwt(publicUser);

    return sendJson(res, 201, {
      token,
      tokenType: 'Bearer',
      expiresIn: 60 * 60 * 24 * 7,
      user: publicUser,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to complete registration.';
    return sendJson(res, 400, { error: message });
  }
}

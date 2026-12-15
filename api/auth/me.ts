import { handlePreflightAndMethod, requireAuth, sendJson, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { findUserById, toPublicUser } from '../_lib/store.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!handlePreflightAndMethod(req, res, ['GET'])) return;

  const payload = requireAuth(req, res);
  if (!payload) return;

  const stored = findUserById(req, payload.sub);
  const user = stored
    ? toPublicUser(stored)
    : {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        phone: '',
        role: payload.role,
        createdAt: new Date(payload.iat * 1000).toISOString(),
      };

  return sendJson(res, 200, {
    user,
    tokenClaims: {
      sub: payload.sub,
      role: payload.role,
      iat: payload.iat,
      exp: payload.exp,
    },
  });
}

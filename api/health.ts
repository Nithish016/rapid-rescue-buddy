import { handlePreflightAndMethod, sendJson, type ApiRequest, type ApiResponse } from './_lib/http.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!handlePreflightAndMethod(req, res, ['GET'])) return;

  return sendJson(res, 200, {
    status: 'ok',
    service: 'rapid-rescue-api',
    jwtConfigured: Boolean(process.env.JWT_SECRET),
    timestamp: new Date().toISOString(),
  });
}

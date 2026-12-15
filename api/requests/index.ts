import { randomUUID } from 'node:crypto';
import {
  handlePreflightAndMethod,
  readJsonBody,
  requireAuth,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/http.js';
import { findUserById, getAllRequests, upsertRequest } from '../_lib/store.js';
import type { ServiceRequest, ServiceRequestStatus } from '../_lib/types.js';

const SERVICE_CATALOG: Record<string, { name: string; price: string }> = {
  fuel: { name: 'Fuel Delivery', price: '₹150' },
  mechanic: { name: 'Mechanic', price: '₹300' },
  tow: { name: 'Towing Service', price: '₹500' },
  tire: { name: 'Tire Change', price: '₹200' },
  battery: { name: 'Battery Jump', price: '₹150' },
  firstaid: { name: 'First Aid', price: '₹100' },
  sos: { name: 'SOS Emergency Dispatch', price: 'Priority' },
};

interface CreateRequestBody {
  serviceId?: string;
  location?: string;
  vehicleInfo?: string;
  notes?: string;
  priority?: 'standard' | 'sos';
}

interface UpdateRequestBody {
  id?: string;
  status?: ServiceRequestStatus;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!handlePreflightAndMethod(req, res, ['GET', 'POST', 'PATCH'])) return;

  const auth = requireAuth(req, res);
  if (!auth) return;

  if (req.method === 'GET') {
    const all = getAllRequests(req);
    const filtered =
      auth.role === 'customer'
        ? all.filter((item) => item.customerId === auth.sub)
        : all;

    return sendJson(res, 200, { requests: filtered });
  }

  if (req.method === 'POST') {
    if (auth.role !== 'customer') {
      return sendJson(res, 403, { error: 'Only customers can create rescue requests.' });
    }

    try {
      const body = await readJsonBody<CreateRequestBody>(req);
      const serviceId = body.serviceId?.trim() || 'mechanic';
      const catalogItem = SERVICE_CATALOG[serviceId] ?? { name: 'Roadside Assistance', price: '₹250' };
      const location = body.location?.trim();

      if (!location) {
        return sendJson(res, 400, { error: 'Pickup location is required.' });
      }

      const customer = findUserById(req, auth.sub);
      const now = new Date().toISOString();
      const newRequest: ServiceRequest = {
        id: `req-${randomUUID().slice(0, 8)}`,
        customerId: auth.sub,
        customerName: customer?.name ?? auth.name,
        customerPhone: customer?.phone || '+91 98765 43210',
        serviceId,
        serviceName: catalogItem.name,
        price: catalogItem.price,
        location,
        vehicleInfo: body.vehicleInfo?.trim() || customer?.vehicleInfo || 'Passenger Vehicle',
        notes: body.notes?.trim() || '',
        priority: body.priority === 'sos' || serviceId === 'sos' ? 'sos' : 'standard',
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };

      upsertRequest(req, res, newRequest);
      return sendJson(res, 201, { request: newRequest });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to create service request.';
      return sendJson(res, 400, { error: message });
    }
  }

  if (req.method === 'PATCH') {
    if (auth.role !== 'provider') {
      return sendJson(res, 403, { error: 'Only service providers can update job status.' });
    }

    try {
      const body = await readJsonBody<UpdateRequestBody>(req);
      const id = body.id?.trim();
      const nextStatus = body.status;

      if (!id || !nextStatus) {
        return sendJson(res, 400, { error: 'Request id and status are required.' });
      }

      if (!['accepted', 'en_route', 'completed'].includes(nextStatus)) {
        return sendJson(res, 400, { error: 'Invalid status transition.' });
      }

      const existing = getAllRequests(req).find((item) => item.id === id);
      if (!existing) {
        return sendJson(res, 404, { error: 'Rescue request not found.' });
      }

      if (existing.providerId && existing.providerId !== auth.sub) {
        return sendJson(res, 409, { error: 'This job has already been claimed by another provider.' });
      }

      const provider = findUserById(req, auth.sub);
      const updated: ServiceRequest = {
        ...existing,
        status: nextStatus,
        providerId: auth.sub,
        providerName: provider?.name ?? auth.name,
        providerPhone: provider?.phone || '+91 98480 11223',
        providerVehicle: provider?.vehicleInfo || 'Rapid Rescue Patrol Unit',
        updatedAt: new Date().toISOString(),
      };

      upsertRequest(req, res, updated);
      return sendJson(res, 200, { request: updated });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update rescue request.';
      return sendJson(res, 400, { error: message });
    }
  }
}

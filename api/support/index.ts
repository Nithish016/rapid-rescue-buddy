import { randomUUID } from 'node:crypto';
import {
  getOptionalAuth,
  handlePreflightAndMethod,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/http.js';
import { findUserById, getAllTickets, upsertTicket } from '../_lib/store.js';
import type { SupportTicket, SupportTicketStatus } from '../_lib/types.js';

interface CreateTicketBody {
  name?: string;
  email?: string;
  phone?: string;
  category?: SupportTicket['category'];
  subject?: string;
  message?: string;
}

interface UpdateTicketBody {
  id?: string;
  replyText?: string;
  status?: SupportTicketStatus;
}

const VALID_CATEGORIES = new Set([
  'rescue_issue',
  'billing_refund',
  'provider_feedback',
  'account_access',
  'safety_sos',
  'general',
]);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!handlePreflightAndMethod(req, res, ['GET', 'POST', 'PATCH'])) return;

  const auth = getOptionalAuth(req);

  if (req.method === 'GET') {
    const all = getAllTickets(req);
    const tickets = auth
      ? all.filter((t) => t.userId === auth.sub || t.email.toLowerCase() === auth.email.toLowerCase())
      : [];
    return sendJson(res, 200, { tickets });
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody<CreateTicketBody>(req);
      const user = auth ? findUserById(req, auth.sub) : undefined;

      const name = body.name?.trim() || user?.name || auth?.name || '';
      const email = body.email?.trim().toLowerCase() || user?.email || auth?.email || '';
      const phone = body.phone?.trim() || user?.phone || '';
      const subject = body.subject?.trim() ?? '';
      const message = body.message?.trim() ?? '';
      const category = body.category && VALID_CATEGORIES.has(body.category) ? body.category : 'general';

      if (!name || !email || !subject || !message) {
        return sendJson(res, 400, { error: 'Name, email, subject, and message are required.' });
      }

      const now = new Date().toISOString();
      const ticketNumber = `RR-CARE-${Math.floor(1000 + Math.random() * 9000)}`;
      const newTicket: SupportTicket = {
        id: `tkt-${randomUUID().slice(0, 8)}`,
        ticketNumber,
        userId: auth?.sub,
        name,
        email,
        phone,
        role: auth?.role ?? 'guest',
        category,
        subject,
        message,
        status: 'open',
        replies: [
          {
            id: `rep-${randomUUID().slice(0, 8)}`,
            sender: 'agent',
            author: 'Rapid Rescue Customer Care Bot',
            text: `Ticket ${ticketNumber} logged under "${category.replace('_', ' ')}". A Hyderabad support specialist will review and respond within 15 minutes.`,
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      upsertTicket(req, res, newTicket);
      return sendJson(res, 201, { ticket: newTicket });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to submit customer care ticket.';
      return sendJson(res, 400, { error: message });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const body = await readJsonBody<UpdateTicketBody>(req);
      const id = body.id?.trim();
      if (!id) {
        return sendJson(res, 400, { error: 'Ticket id is required.' });
      }

      const existing = getAllTickets(req).find((t) => t.id === id);
      if (!existing) {
        return sendJson(res, 404, { error: 'Support ticket not found.' });
      }

      const now = new Date().toISOString();
      const nextReplies = [...existing.replies];
      if (body.replyText?.trim()) {
        nextReplies.push({
          id: `rep-${randomUUID().slice(0, 8)}`,
          sender: 'user',
          author: auth?.name || existing.name,
          text: body.replyText.trim(),
          createdAt: now,
        });
      }

      const nextStatus: SupportTicketStatus =
        body.status && ['open', 'in_progress', 'resolved'].includes(body.status)
          ? body.status
          : existing.status;

      const updated: SupportTicket = {
        ...existing,
        status: nextStatus,
        replies: nextReplies,
        updatedAt: now,
      };

      upsertTicket(req, res, updated);
      return sendJson(res, 200, { ticket: updated });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update ticket.';
      return sendJson(res, 400, { error: message });
    }
  }
}

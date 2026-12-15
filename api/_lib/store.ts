import { hashPassword, signCookiePayload, verifyCookiePayload } from './jwt.js';
import { appendSetCookie, parseCookies, type ApiRequest, type ApiResponse } from './http.js';
import type { PublicUser, ServiceRequest, StoredUser, SupportTicket } from './types.js';

const COOKIE_USERS = 'rr_custom_users';
const COOKIE_REQUESTS = 'rr_custom_requests';
const COOKIE_TICKETS = 'rr_custom_tickets';

let seededUsersCache: StoredUser[] | null = null;

function getSeededUsers(): StoredUser[] {
  if (seededUsersCache) return seededUsersCache;

  seededUsersCache = [
    {
      id: 'cust-demo-01',
      name: 'Aarav Sharma',
      email: 'customer@rapidrescue.in',
      phone: '+91 98765 43210',
      role: 'customer',
      vehicleInfo: 'Hyundai i20 • TS09EA1234',
      createdAt: '2026-01-10T09:00:00.000Z',
      passwordHash: hashPassword('Customer@123', 'seed-cust-01-salt'),
    },
    {
      id: 'cust-demo-02',
      name: 'Priya Reddy',
      email: 'priya@rapidrescue.in',
      phone: '+91 98111 22334',
      role: 'customer',
      vehicleInfo: 'Honda City • TS07FJ8842',
      createdAt: '2026-01-12T10:30:00.000Z',
      passwordHash: hashPassword('Customer@123', 'seed-cust-02-salt'),
    },
    {
      id: 'prov-demo-01',
      name: 'Rajesh Kumar',
      email: 'provider@rapidrescue.in',
      phone: '+91 98480 11223',
      role: 'provider',
      vehicleInfo: 'Mahindra Bolero Rescue Rig • TS09UA7711',
      serviceArea: 'Madhapur, Hitech City & Gachibowli, Hyderabad',
      specialties: ['Fuel Delivery', 'Mechanic', 'Towing Service', 'Battery Jump'],
      rating: 4.9,
      isAvailable: true,
      createdAt: '2026-01-05T08:00:00.000Z',
      passwordHash: hashPassword('Provider@123', 'seed-prov-01-salt'),
    },
  ];

  return seededUsersCache;
}

const SEEDED_REQUESTS: ServiceRequest[] = [
  {
    id: 'req-seed-101',
    customerId: 'cust-demo-02',
    customerName: 'Priya Reddy',
    customerPhone: '+91 98111 22334',
    serviceId: 'battery',
    serviceName: 'Battery Jump',
    price: '₹150',
    location: 'Mindspace IT Park Gate 2, Madhapur, Hyderabad',
    vehicleInfo: 'Honda City • TS07FJ8842',
    notes: 'Car lights stayed on, battery completely drained.',
    priority: 'standard',
    status: 'pending',
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'req-seed-102',
    customerId: 'cust-demo-02',
    customerName: 'Vikram Nair',
    customerPhone: '+91 99080 55667',
    serviceId: 'tire',
    serviceName: 'Tire Change',
    price: '₹200',
    location: 'ORR Exit 19, Gachibowli, Hyderabad',
    vehicleInfo: 'Tata Nexon • TS08GZ4410',
    notes: 'Rear left tire puncture on outer ring road shoulder.',
    priority: 'sos',
    status: 'pending',
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
  {
    id: 'req-seed-103',
    customerId: 'cust-demo-01',
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98765 43210',
    serviceId: 'fuel',
    serviceName: 'Fuel Delivery',
    price: '₹150',
    location: 'Jubilee Hills Checkpost, Hyderabad',
    vehicleInfo: 'Hyundai i20 • TS09EA1234',
    notes: 'Delivered 5L petrol.',
    priority: 'standard',
    status: 'completed',
    providerId: 'prov-demo-01',
    providerName: 'Rajesh Kumar',
    providerPhone: '+91 98480 11223',
    providerVehicle: 'Mahindra Bolero Rescue Rig • TS09UA7711',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
];

const SEEDED_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-seed-201',
    ticketNumber: 'RR-CARE-2041',
    userId: 'cust-demo-01',
    name: 'Aarav Sharma',
    email: 'customer@rapidrescue.in',
    phone: '+91 98765 43210',
    role: 'customer',
    category: 'billing_refund',
    subject: 'Receipt copy for Fuel Delivery',
    message: 'Could you please confirm GST breakdown for my Jubilee Hills fuel delivery?',
    status: 'resolved',
    replies: [
      {
        id: 'rep-seed-1',
        sender: 'agent',
        author: 'Ananya (Customer Care)',
        text: 'Hi Aarav! Your invoice #INV-7741 including GST details has been emailed to customer@rapidrescue.in. Let us know if you need anything else.',
        createdAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
  },
];

// Warm-instance in-memory mirrors (backed by HMAC-signed HttpOnly cookies for Vercel statelessness)
const memoryUsers = new Map<string, StoredUser>();
const memoryRequests = new Map<string, ServiceRequest>();
const memoryTickets = new Map<string, SupportTicket>();

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _ignored, ...pub } = user;
  return pub;
}

export function getAllUsers(req: ApiRequest): StoredUser[] {
  const cookies = parseCookies(req);
  const cookieUsers = verifyCookiePayload<StoredUser[]>(cookies[COOKIE_USERS]) ?? [];
  const merged = new Map<string, StoredUser>();

  for (const u of getSeededUsers()) merged.set(u.email.toLowerCase(), u);
  for (const u of memoryUsers.values()) merged.set(u.email.toLowerCase(), u);
  for (const u of cookieUsers) merged.set(u.email.toLowerCase(), u);

  return Array.from(merged.values());
}

export function findUserByEmail(req: ApiRequest, email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  return getAllUsers(req).find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(req: ApiRequest, id: string): StoredUser | undefined {
  return getAllUsers(req).find((u) => u.id === id);
}

export function saveNewUser(req: ApiRequest, res: ApiResponse, user: StoredUser): void {
  memoryUsers.set(user.email.toLowerCase(), user);
  const cookies = parseCookies(req);
  const existing = verifyCookiePayload<StoredUser[]>(cookies[COOKIE_USERS]) ?? [];
  const next = [user, ...existing.filter((u) => u.email.toLowerCase() !== user.email.toLowerCase())].slice(0, 5);
  appendSetCookie(res, COOKIE_USERS, signCookiePayload(next));
}

export function getAllRequests(req: ApiRequest): ServiceRequest[] {
  const cookies = parseCookies(req);
  const cookieReqs = verifyCookiePayload<ServiceRequest[]>(cookies[COOKIE_REQUESTS]) ?? [];
  const merged = new Map<string, ServiceRequest>();

  for (const r of SEEDED_REQUESTS) merged.set(r.id, r);
  for (const r of memoryRequests.values()) merged.set(r.id, r);
  for (const r of cookieReqs) merged.set(r.id, r);

  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function upsertRequest(req: ApiRequest, res: ApiResponse, item: ServiceRequest): void {
  memoryRequests.set(item.id, item);
  const cookies = parseCookies(req);
  const existing = verifyCookiePayload<ServiceRequest[]>(cookies[COOKIE_REQUESTS]) ?? [];
  const next = [item, ...existing.filter((r) => r.id !== item.id)].slice(0, 10);
  appendSetCookie(res, COOKIE_REQUESTS, signCookiePayload(next));
}

export function getAllTickets(req: ApiRequest): SupportTicket[] {
  const cookies = parseCookies(req);
  const cookieTickets = verifyCookiePayload<SupportTicket[]>(cookies[COOKIE_TICKETS]) ?? [];
  const merged = new Map<string, SupportTicket>();

  for (const t of SEEDED_TICKETS) merged.set(t.id, t);
  for (const t of memoryTickets.values()) merged.set(t.id, t);
  for (const t of cookieTickets) merged.set(t.id, t);

  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function upsertTicket(req: ApiRequest, res: ApiResponse, ticket: SupportTicket): void {
  memoryTickets.set(ticket.id, ticket);
  const cookies = parseCookies(req);
  const existing = verifyCookiePayload<SupportTicket[]>(cookies[COOKIE_TICKETS]) ?? [];
  const next = [ticket, ...existing.filter((t) => t.id !== ticket.id)].slice(0, 8);
  appendSetCookie(res, COOKIE_TICKETS, signCookiePayload(next));
}

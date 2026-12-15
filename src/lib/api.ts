export type UserRole = 'customer' | 'provider';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  vehicleInfo?: string;
  serviceArea?: string;
  specialties?: string[];
  rating?: number;
  isAvailable?: boolean;
  createdAt: string;
}

export interface TokenClaims {
  sub: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: PublicUser;
}

export type ServiceRequestStatus = 'pending' | 'accepted' | 'en_route' | 'completed';

export interface ServiceRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  price: string;
  location: string;
  vehicleInfo: string;
  notes?: string;
  priority: 'standard' | 'sos';
  status: ServiceRequestStatus;
  providerId?: string;
  providerName?: string;
  providerPhone?: string;
  providerVehicle?: string;
  createdAt: string;
  updatedAt: string;
}

export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved';

export type SupportCategory =
  | 'rescue_issue'
  | 'billing_refund'
  | 'provider_feedback'
  | 'account_access'
  | 'safety_sos'
  | 'general';

export interface SupportReply {
  id: string;
  sender: 'user' | 'agent';
  author: string;
  text: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole | 'guest';
  category: SupportCategory;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  replies: SupportReply[];
  createdAt: string;
  updatedAt: string;
}

export const JWT_STORAGE_KEY = 'rr_jwt_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(JWT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(JWT_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(JWT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers, ...rest } = options;
  const token = !skipAuth ? getStoredToken() : null;

  const response = await fetch(path, {
    credentials: 'include',
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMessage =
      typeof (data as { error?: string }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return data as T;
}

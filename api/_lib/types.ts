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

export interface StoredUser extends PublicUser {
  passwordHash: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  iat: number;
  exp: number;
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
  category: 'rescue_issue' | 'billing_refund' | 'provider_feedback' | 'account_access' | 'safety_sos' | 'general';
  subject: string;
  message: string;
  status: SupportTicketStatus;
  replies: SupportReply[];
  createdAt: string;
  updatedAt: string;
}

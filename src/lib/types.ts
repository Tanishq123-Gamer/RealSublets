export type UserRole = 'tenant' | 'owner' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  verified: boolean;
  createdAt: Date;
}

export interface Property {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description: string;
  address: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  verified: boolean;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  ownerVerified: boolean; // Added owner verification status
  assignedToTenant?: boolean; // Added assigned to tenant status
  createdAt: Date;
}

export interface Interest {
  id: string;
  propertyId: string;
  tenantId: string;
  tenantName: string;
  tenantEmail: string;
  ownerId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
}

export interface Chat {
  id: string;
  propertyId: string;
  propertyTitle: string;
  ownerId: string;
  ownerName: string;
  tenantId: string;
  tenantName: string;
  expiresAt: Date;
  extensionRequested: boolean;
  clientAccepted: boolean;
  status: 'active' | 'expired' | 'closed';
  createdAt: Date;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: Date;
  // Add read status tracking
  isRead?: boolean;
  readAt?: Date;
}

// Add interface for chat closing requests
export interface ChatCloseRequest {
  id: string;
  chatId: string;
  requesterId: string;
  requesterRole: 'owner' | 'tenant';
  acceptedByOwnerId: boolean;
  acceptedByTenantId: boolean;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

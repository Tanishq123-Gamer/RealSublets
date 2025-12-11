import { User, Property, Interest, Chat, Message, UserRole, ChatCloseRequest } from './types';

const API_BASE_URL = '/api';

let authToken: string | null = null;

if (typeof window !== 'undefined') {
  authToken = localStorage.getItem('authToken');
}

// Set auth token
export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }
};

// API request helper
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  console.log('Making request to:', url, authToken);
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` }),
      ...options.headers,
    },
    ...options,
  };
  
  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

// ============ AUTH ============
export const auth = {
  async register(email: string, password: string, name: string, role: UserRole): Promise<{ user: User | null; error: string | null }> {
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name, role }),
      });
      
      if (data.token) {
        setAuthToken(data.token);
      }
      
      return { user: data.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message || 'Registration failed' };
    }
  },

  async login(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      if (data.token) {
        setAuthToken(data.token);
      }
      
      return { user: data.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message || 'Login failed' };
    }
  },

  async logout(): Promise<void> {
    setAuthToken(null);
    localStorage.removeItem('currentUser');
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const data = await apiRequest('/auth/me');
      return data.user;
    } catch (error) {
      setAuthToken(null);
      return null;
    }
  },

  async verifyEmail(): Promise<{ success: boolean; message?: string }> {
    try {
      const data = await apiRequest('/auth/verify-email', {
        method: 'POST',
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to verify email' };
    }
  },

  // New OTP functions
  async resendOTP(): Promise<{ success: boolean; message?: string }> {
    try {
      const data = await apiRequest('/auth/resend-otp', {
        method: 'POST',
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to resend OTP' };
    }
  },

  async verifyEmailWithOTP(otp: string): Promise<{ success: boolean; message?: string }> {
    try {
      const data = await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ otp }),
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to verify email' };
    }
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to process request' };
    }
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const data = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to change password' };
    }
  },

  async updateProfile(name: string): Promise<{ success: boolean; user?: User; message: string }> {
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name }),
      });
      return { success: true, user: data.user, message: data.message };
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to update profile' };
    }
  }
};

// ============ PROPERTIES ============
export const properties = {
  async getAll(): Promise<Property[]> {
    const data = await apiRequest('/properties');
    return data;
  },

  async getVerified(): Promise<Property[]> {
    const data = await apiRequest('/properties/verified');
    return data;
  },

  async getById(id: string): Promise<Property | null> {
    try {
      const data = await apiRequest(`/properties/${id}`);
      return data;
    } catch (error) {
      return null;
    }
  },

  async getByOwner(ownerId: string): Promise<Property[]> {
    const data = await apiRequest(`/properties/owner/${ownerId}`);
    return data;
  },

  async getByTenant(tenantId: string): Promise<Property[]> {
    const data = await apiRequest(`/properties/tenant/${tenantId}`);
    return data;
  },

  async create(property: Omit<Property, 'id' | 'createdAt' | 'verified' | 'verificationStatus'>): Promise<Property> {
    const data = await apiRequest('/properties', {
      method: 'POST',
      body: JSON.stringify(property),
    });
    return data;
  },

  async requestVerification(propertyId: string): Promise<{ success: boolean }> {
    try {
      await apiRequest(`/properties/${propertyId}/request-verification`, {
        method: 'POST',
      });
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },

  async updateVerificationStatus(propertyId: string, status: 'approved' | 'rejected'): Promise<{ success: boolean }> {
    try {
      await apiRequest(`/properties/${propertyId}/verification-status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },

  async getPendingVerification(): Promise<Property[]> {
    const data = await apiRequest('/properties/admin/pending-verifications');
    return data;
  },

  // New delete property function
  async deleteProperty(propertyId: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const data = await apiRequest(`/properties/${propertyId}`, {
        method: 'DELETE',
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to delete property' };
    }
  }
};

// ============ INTERESTS ============
export const interests = {
  async create(propertyId: string, tenantId: string, tenantName: string, tenantEmail: string, ownerId: string): Promise<Interest> {
    const data = await apiRequest('/interests', {
      method: 'POST',
      body: JSON.stringify({ propertyId }),
    });
    return data;
  },

  async getByOwner(ownerId: string): Promise<Interest[]> {
    // Fixed: The backend endpoint doesn't expect an ownerId parameter in the URL
    // It uses the authenticated user's ID from the token
    const data = await apiRequest('/interests/owner');
    return data;
  },

  async getByTenant(tenantId: string): Promise<Interest[]> {
    // Fixed: The backend endpoint doesn't expect a tenantId parameter in the URL
    // It uses the authenticated user's ID from the token
    const data = await apiRequest('/interests/tenant');
    return data;
  },

  async accept(interestId: string): Promise<Chat | null> {
    try {
      const data = await apiRequest(`/interests/${interestId}/accept`, {
        method: 'POST',
      });
      return data;
    } catch (error) {
      return null;
    }
  },

  async reject(interestId: string): Promise<{ success: boolean }> {
    try {
      await apiRequest(`/interests/${interestId}/reject`, {
        method: 'POST',
      });
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },
};

// ============ CHATS ============
export const chats = {
  async getByUser(userId: string): Promise<Chat[]> {
    const data = await apiRequest('/chats');
    return data;
  },

  async getByPropertyId(propertyId: string): Promise<Chat[]> {
    const data = await apiRequest(`/chats/property/${propertyId}`);
    return data;
  },

  async getById(chatId: string): Promise<Chat | null> {
    try {
      const data = await apiRequest(`/chats/${chatId}`);
      return data;
    } catch (error) {
      return null;
    }
  },

  async requestExtension(chatId: string): Promise<{ success: boolean }> {
    try {
      await apiRequest(`/chats/${chatId}/request-extension`, {
        method: 'POST',
      });
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },

  async acceptClient(chatId: string): Promise<{ success: boolean }> {
    try {
      await apiRequest(`/chats/${chatId}/accept-client`, {
        method: 'POST',
      });
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  },
  
  // Request to close chat mutually
  async requestClose(chatId: string): Promise<ChatCloseRequest> {
    const data = await apiRequest(`/chats/${chatId}/request-close`, {
      method: 'POST',
    });
    return data;
  },
  
  // Accept a close request
  async acceptCloseRequest(requestId: string): Promise<{ success: boolean, closeRequest?: ChatCloseRequest }> {
    try {
      const data = await apiRequest(`/chats/close-request/${requestId}/accept`, {
        method: 'POST',
      });
      return { success: true, closeRequest: data.closeRequest };
    } catch (error) {
      return { success: false };
    }
  },
  
  // Get close requests for a chat
  async getCloseRequests(chatId: string): Promise<ChatCloseRequest[]> {
    const data = await apiRequest(`/chats/${chatId}/close-requests`);
    return data;
  }
};

// ============ MESSAGES ============
export const messages = {
  async getByChatId(chatId: string): Promise<Message[]> {
    const data = await apiRequest(`/messages/${chatId}`);
    return data;
  },

  async send(chatId: string, senderId: string, senderName: string, content: string): Promise<Message> {
    const data = await apiRequest('/messages', {
      method: 'POST',
      body: JSON.stringify({ chatId, content }),
    });
    return data;
  },
  
  // Get unread message count
  async getUnreadCount(): Promise<number> {
    const data = await apiRequest('/messages/unread/count');
    return data.unreadCount;
  }
};

// ============ ADMIN REPORTS ============
export const reports = {
  async getStats(): Promise<{
    totalUsers: number;
    totalProperties: number;
    pendingVerifications: number;
    activeChats: number;
    totalTenants: number;
    totalOwners: number;
    placedTenants: number;
  }> {
    const data = await apiRequest('/admin/stats');
    return data;
  },
  
  async getAllUsers(): Promise<User[]> {
    const data = await apiRequest('/admin/users');
    return data;
  },
  
  async getUserById(id: string): Promise<User | null> {
    try {
      const data = await apiRequest(`/admin/users/${id}`);
      return data;
    } catch (error) {
      return null;
    }
  },

  async updateUserVerification(id: string, verified: boolean): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const data = await apiRequest(`/admin/users/${id}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ verified }),
      });
      return { success: true, user: data };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to update user verification status' };
    }
  },

  async deleteUser(id: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const data = await apiRequest(`/admin/users/${id}`, {
        method: 'DELETE',
      });
      return { success: true, message: data.message };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to delete user' };
    }
  }
};

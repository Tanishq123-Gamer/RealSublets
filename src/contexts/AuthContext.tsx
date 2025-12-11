import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '@/lib/types';
import { auth } from '@/lib/backend';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  register: (email: string, password: string, name: string, role: UserRole) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  verifyEmail: () => Promise<{ success: boolean; message?: string }>;
  verifyEmailWithOTP: (otp: string) => Promise<{ success: boolean; message?: string }>;
  resendOTP: () => Promise<{ success: boolean; message?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  updateProfile: (name: string) => Promise<{ success: boolean; user?: User; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await auth.getCurrentUser();
      setUser(currentUser);
      setLoading(false);
    };
    loadUser();
  }, []);

  const refreshUser = async () => {
    const currentUser = await auth.getCurrentUser();
    setUser(currentUser);
  };

  const login = async (email: string, password: string) => {
    const { user, error } = await auth.login(email, password);
    if (user) {
      setUser(user);
    }
    return { error };
  };

  const register = async (email: string, password: string, name: string, role: UserRole) => {
    const { user, error } = await auth.register(email, password, name, role);
    if (user) {
      setUser(user);
    }
    return { error };
  };

  const logout = async () => {
    await auth.logout();
    setUser(null);
  };

  const verifyEmail = async () => {
    return await auth.verifyEmail();
  };

  const verifyEmailWithOTP = async (otp: string) => {
    const result = await auth.verifyEmailWithOTP(otp);
    // Refresh user data after successful verification
    if (result.success) {
      await refreshUser();
    }
    return result;
  };

  const resendOTP = async () => {
    return await auth.resendOTP();
  };

  const forgotPassword = async (email: string) => {
    return await auth.forgotPassword(email);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    return await auth.changePassword(currentPassword, newPassword);
  };

  const updateProfile = async (name: string) => {
    const result = await auth.updateProfile(name);
    // Refresh user data after successful update
    if (result.success && result.user) {
      setUser(result.user);
    }
    return result;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    verifyEmail,
    verifyEmailWithOTP,
    resendOTP,
    forgotPassword,
    changePassword,
    updateProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
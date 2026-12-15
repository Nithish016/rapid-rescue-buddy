import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  apiFetch,
  getStoredToken,
  setStoredToken,
  type AuthResponse,
  type PublicUser,
  type TokenClaims,
  type UserRole,
} from '@/lib/api';

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  vehicleInfo?: string;
  serviceArea?: string;
  specialties?: string[];
}

interface AuthContextValue {
  user: PublicUser | null;
  token: string | null;
  tokenClaims: TokenClaims | null;
  isLoading: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<PublicUser>;
  register: (payload: RegisterPayload) => Promise<PublicUser>;
  logout: () => void;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function decodeClaimsPreview(token: string): TokenClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json) as TokenClaims;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [tokenClaims, setTokenClaims] = useState<TokenClaims | null>(() => {
    const existing = getStoredToken();
    return existing ? decodeClaimsPreview(existing) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()));

  const clearAuth = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setTokenClaims(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      clearAuth();
      setIsLoading(false);
      return;
    }

    try {
      const data = await apiFetch<{ user: PublicUser; tokenClaims: TokenClaims }>('/api/auth/me');
      setUser(data.user);
      setToken(activeToken);
      setTokenClaims(data.tokenClaims);
    } catch {
      clearAuth();
    } finally {
      setIsLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string, role?: UserRole) => {
    const data = await apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email, password, role }),
    });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setTokenClaims(decodeClaimsPreview(data.token));
    return data.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setTokenClaims(decodeClaimsPreview(data.token));
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        tokenClaims,
        isLoading,
        login,
        register,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

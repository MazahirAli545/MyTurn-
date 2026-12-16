import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  api,
  tokens,
  verifyOtp,
  passwordLogin as apiPasswordLogin,
  changePassword as apiChangePassword,
  type AdminUser,
  type Me,
} from './api';

interface AuthState {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, code: string) => Promise<void>;
  passwordLogin: (email: string, password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tokens.access) {
      setLoading(false);
      return;
    }
    api
      .get<Me>('/users/me')
      .then((me) =>
        setUser({
          id: me.id,
          role: me.role,
          email: me.email,
          displayName: me.displayName,
          mustChangePassword: me.mustChangePassword,
        }),
      )
      .catch(() => tokens.clear())
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, code: string): Promise<void> {
    const authed = await verifyOtp(email, code);
    setUser(authed);
  }

  async function passwordLogin(email: string, password: string): Promise<void> {
    const authed = await apiPasswordLogin(email, password);
    setUser(authed);
  }

  async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiChangePassword(currentPassword, newPassword);
    setUser((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
  }

  function logout(): void {
    tokens.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, passwordLogin, changePassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

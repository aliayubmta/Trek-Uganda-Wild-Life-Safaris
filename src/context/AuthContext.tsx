import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

interface AdminSession {
  authenticated: boolean;
  email: string;
  fullName: string;
  isAdmin: boolean;
  canBootstrap: boolean;
  admin: {
    id: string;
    email: string;
    role: string;
    fullName: string | null;
  } | null;
}

interface AuthContextValue {
  user: User | null;
  idToken: string | null;
  loading: boolean;
  adminSession: AdminSession | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  claimBootstrapAdmin: () => Promise<void>;
  refreshSession: () => Promise<void>;
  getFreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchAdminSession = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as AdminSession;
        setAdminSession(data);
      } else {
        setAdminSession(null);
      }
    } catch {
      setAdminSession(null);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const token = await nextUser.getIdToken();
          setIdToken(token);
          await fetchAdminSession(token);
        } catch {
          setIdToken(null);
          setAdminSession(null);
        }
      } else {
        setIdToken(null);
        setAdminSession(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [fetchAdminSession]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      setIdToken(token);
      await fetchAdminSession(token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  }, [fetchAdminSession]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIdToken(null);
    setAdminSession(null);
  }, []);

  const getFreshToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    const token = await auth.currentUser.getIdToken(false);
    setIdToken(token);
    return token;
  }, []);

  const refreshSession = useCallback(async () => {
    const token = await getFreshToken();
    if (token) {
      await fetchAdminSession(token);
    }
  }, [fetchAdminSession, getFreshToken]);

  const claimBootstrapAdmin = useCallback(async () => {
    setAuthError(null);
    const token = await getFreshToken();
    if (!token) return;
    const res = await fetch('/api/admin/bootstrap', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setAuthError(body.error || 'Unable to activate administrator account.');
      return;
    }
    await fetchAdminSession(token);
  }, [fetchAdminSession, getFreshToken]);

  return (
    <AuthContext.Provider
      value={{
        user,
        idToken,
        loading,
        adminSession,
        authError,
        signInWithGoogle,
        logout,
        claimBootstrapAdmin,
        refreshSession,
        getFreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}

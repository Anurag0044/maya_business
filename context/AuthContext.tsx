"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { BackendUser } from "@/components/workspace/types";
import {
  ApiError,
  fetchCurrentUser,
  isApiConfigured,
  logoutBackend,
} from "@/lib/api";
import { clearSession } from "@/app/actions/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

interface AuthContextType {
  user: BackendUser | null;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<BackendUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async () => {
    if (!isApiConfigured) return;
    try {
      const current = await fetchCurrentUser();
      setUser(current);
    } catch {
      // Caller handles navigation/session state
    }
  };

  const logout = async () => {
    try {
      if (isFirebaseConfigured) {
        await signOut(getFirebaseAuth());
      }
    } catch {
      // Ignore Firebase client sign-out error
    }
    await Promise.allSettled([logoutBackend(), clearSession()]);
    setUser(null);
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  };

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const pathname =
        typeof window !== "undefined" ? window.location.pathname : "/";
      const isProtectedRoute = pathname.startsWith("/workspace");

      if (!isApiConfigured || !isProtectedRoute) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const current = await fetchCurrentUser();
        if (isMounted && current?.id) {
          setUser(current);
        }
      } catch (err) {
        if (!isMounted) return;
        if (err instanceof ApiError && err.status === 401) {
          await clearSession();
          window.location.href = `/login?next=${encodeURIComponent(pathname)}`;
          return;
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

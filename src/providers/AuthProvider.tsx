"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/services/auth";
import type { AuthCredentials, RegisterInput, User } from "@/types/user";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  sessionError: string | null;
  retrySession: () => Promise<void>;
  login: (credentials: AuthCredentials) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_ERROR_MESSAGE =
  "Não foi possível verificar sua sessão. O token continua salvo; tente de novo.";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const restoreSession = useCallback(async () => {
    setIsLoading(true);
    setSessionError(null);

    try {
      const current = await getCurrentUser();
      setUser(current);
    } catch {
      setUser(null);
      setSessionError(SESSION_ERROR_MESSAGE);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((current) => {
        if (!active) return;
        setUser(current);
        setSessionError(null);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setSessionError(SESSION_ERROR_MESSAGE);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      queryClient.removeQueries({ queryKey: ["pantry"] });
      setUser(null);
      setSessionError(null);
    }

    window.addEventListener("wherecipe:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("wherecipe:unauthorized", handleUnauthorized);
    };
  }, [queryClient]);

  const login = useCallback(async (credentials: AuthCredentials) => {
    const next = await loginUser(credentials);
    setSessionError(null);
    setUser(next);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const next = await registerUser(input);
    setSessionError(null);
    setUser(next);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      queryClient.removeQueries({ queryKey: ["pantry"] });
      setSessionError(null);
      setUser(null);
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      sessionError,
      retrySession: restoreSession,
      login,
      register,
      logout,
    }),
    [user, isLoading, sessionError, restoreSession, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return context;
}

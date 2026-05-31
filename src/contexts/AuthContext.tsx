import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authAPI, saveToken, getToken, removeToken } from "../api";
import type { User } from "../types";

interface AuthState {
  isLoading: boolean;
  isLoggedIn: boolean;
  user: User | null;
  token: string | null;
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  register: (data: {
    username: string;
    password: string;
    email?: string;
    phone?: string;
    org_name?: string;
    org_slug?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isLoggedIn: false,
    user: null,
    token: null,
  });

  // Check for existing token on app launch
  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          const { data } = await authAPI.getUser();
          setState({ isLoading: false, isLoggedIn: true, user: data, token });
        } else {
          setState((s) => ({ ...s, isLoading: false }));
        }
      } catch {
        await removeToken();
        setState({ isLoading: false, isLoggedIn: false, user: null, token: null });
      }
    })();
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { data } = await authAPI.login(username, password);
    await saveToken(data.token);
    setState({ isLoading: false, isLoggedIn: true, user: data.user, token: data.token });
  }, []);

  const register = useCallback(
    async (regData: {
      username: string;
      password: string;
      email?: string;
      phone?: string;
      org_name?: string;
      org_slug?: string;
    }) => {
      const { data } = await authAPI.register(regData);
      await saveToken(data.token);
      setState({ isLoading: false, isLoggedIn: true, user: data.user, token: data.token });
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // Token might already be expired — that's fine
    }
    await removeToken();
    setState({ isLoading: false, isLoggedIn: false, user: null, token: null });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authAPI.getUser();
      setState((s) => ({ ...s, user: data }));
    } catch {
      // Ignore — user will see stale data
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

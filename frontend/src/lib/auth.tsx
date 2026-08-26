"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";

export type User = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "AUTHOR";
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, passwordConfirmation: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) {
      setLoading(false);
      return;
    }
    setToken(t);
    api<User>("/me", { token: t })
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem("token");
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function persist(t: string, u: User) {
    localStorage.setItem("token", t);
    setToken(t);
    setUser(u);
  }

  async function login(email: string, password: string) {
    const res = await api<{ user: User; token: string }>("/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
    persist(res.token, res.user);
  }

  async function register(name: string, email: string, password: string, passwordConfirmation: string) {
    const res = await api<{ user: User; token: string }>("/register", {
      method: "POST",
      body: { name, email, password, password_confirmation: passwordConfirmation },
      auth: false,
    });
    persist(res.token, res.user);
  }

  async function logout() {
    try {
      await api("/logout", { method: "POST" });
    } catch {
      // ignore
    }
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
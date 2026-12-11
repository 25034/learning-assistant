import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "user" | "admin";

interface User {
  id: string;
  username: string;
  role: Role;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await axios.get<User>("/api/me");
      console.log(data);
      setUser(data);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [])

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function login(username: string, password: string) {
    await axios.post("/api/login", { username, password });
    await refresh();
  }

  async function register(username: string, password: string) {
    await axios.post("/api/register", { username, password });
    await refresh();
  }

  async function logout() {
    try {
      await axios.post("/api/logout");
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>

  )
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be inside <AuthProvider>");
  }
  return ctx;
}

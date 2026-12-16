import { useState, useEffect, type ReactNode } from "react";
import { AuthContext, type User } from "../hooks/useAuth";
import { api, TOKEN_KEY } from "../services/api";
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, set] = useState<User | null>(null);
  const [loading, busy] = useState(!!localStorage.getItem(TOKEN_KEY));
  useEffect(() => {
    let active = true;
    const token = localStorage.getItem(TOKEN_KEY);
    if (token)
      api
        .get<User>("/auth/me")
        .then((r) => {
          if (active && token === localStorage.getItem(TOKEN_KEY)) set(r.data);
        })
        .catch(() => {})
        .finally(() => {
          if (active) busy(false);
        });
    return () => {
      active = false;
    };
  }, []);
  return (
    <AuthContext
      value={{
        user,
        loading,
        save: ({ user, token }) => {
          localStorage.setItem(TOKEN_KEY, token);
          set(user);
        },
        logout: () => {
          localStorage.removeItem(TOKEN_KEY);
          set(null);
        },
      }}
    >
      {children}
    </AuthContext>
  );
}

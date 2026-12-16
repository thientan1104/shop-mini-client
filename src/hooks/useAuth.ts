import { createContext, useContext } from "react";
export type User = {
  id: number;
  email: string;
  fullName: string;
  role: "customer" | "admin";
};
type Auth = {
  user: User | null;
  loading: boolean;
  save: (data: { user: User; token: string }) => void;
  logout: () => void;
};
export const AuthContext = createContext<Auth | null>(null);
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw Error("Thiếu AuthProvider");
  return ctx;
}

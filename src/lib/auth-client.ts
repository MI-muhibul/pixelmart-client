import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export type UserRole = "admin" | "seller" | "buyer";
export type UserStatus = "active" | "blocked";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [jwtClient()],
});

export function getDashboardPathByRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

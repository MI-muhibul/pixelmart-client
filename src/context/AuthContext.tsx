"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiError, apiFetch, getStoredAuthToken, setAuthToken } from "@/lib/api";
import { authClient, type UserRole, type UserStatus } from "@/lib/auth-client";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string;
  bio?: string;
  role: UserRole;
  status: UserStatus;
  sellerApplication?: {
    storeName?: string;
    storeDescription?: string;
    status?: "pending" | "approved" | "rejected";
    rejectionReason?: string;
  } | null;
  sellerVerification?: {
    status?: "pending" | "approved" | "rejected";
  } | null;
  wishlist?: string[];
}

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<AuthenticatedUser | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState<AuthenticatedUser | null>(null);
  const [bootstrapped, setBootstrapped] = useState<boolean>(false);

  const refreshUser = useCallback(async (): Promise<AuthenticatedUser | null> => {
    try {
      const tokenRes = await authClient.token().catch(() => null);
      if (tokenRes?.data?.token) {
        setAuthToken(tokenRes.data.token);
      }
      const res = await apiFetch<{ success: boolean; data: AuthenticatedUser }>(
        "/api/users/me",
      );
      setProfile(res.data);
      return res.data;
    } catch (err) {
      setAuthToken(null);
      if (err instanceof ApiError && err.status === 403) {
        setProfile({
          id: "blocked",
          name: "Blocked Account",
          email: "",
          role: "buyer",
          status: "blocked",
        } as AuthenticatedUser);
        return null;
      }
      setProfile(null);
      return null;
    } finally {
      setBootstrapped(true);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    const hasStoredToken = Boolean(getStoredAuthToken());
    if (!session?.user && !hasStoredToken) {
      setProfile(null);
      setBootstrapped(true);
      return;
    }

    void refreshUser();
  }, [isPending, session?.user, refreshUser]);

  const signOut = useCallback(async () => {
    await authClient.signOut().catch(() => null);
    setAuthToken(null);
    setProfile(null);
  }, []);

  const isLoading = isPending || !bootstrapped;

  const value = useMemo<AuthContextValue>(
    () => ({
      user: profile,
      isLoading,
      isAuthenticated: Boolean(profile),
      refreshUser,
      signOut,
    }),
    [profile, isLoading, refreshUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

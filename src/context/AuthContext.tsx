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
import { apiFetch } from "@/lib/api";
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
  const [profileLoading, setProfileLoading] = useState<boolean>(false);

  const refreshUser = useCallback(async (): Promise<AuthenticatedUser | null> => {
    try {
      setProfileLoading(true);
      const res = await apiFetch<{ success: boolean; data: AuthenticatedUser }>(
        "/api/users/me",
      );
      setProfile(res.data);
      return res.data;
    } catch {
      setProfile(null);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    void refreshUser();
  }, [isPending, session?.user, refreshUser]);

  const signOut = useCallback(async () => {
    await authClient.signOut();
    setProfile(null);
  }, []);

  const isLoading = isPending || (Boolean(session?.user) && profileLoading && !profile);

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

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/auth-client";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Wait until session hydration finishes so reloads never falsely redirect to /login.
    if (isLoading) return;

    if (!user) {
      const target = encodeURIComponent(pathname || "/");
      router.replace(`/login?callbackUrl=${target}`);
      return;
    }

    if (user.status === "blocked") {
      router.replace("/unauthorized");
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [isLoading, user, allowedRoles, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="h-9 w-9 rounded-full border-2 border-border border-t-accent animate-spin" />
        <p className="text-sm text-muted-foreground">Verifying session...</p>
      </div>
    );
  }

  if (!user || user.status === "blocked") {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}

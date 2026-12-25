"use client";

import { DashboardShell } from "@/components/DashboardShell";
import { ProfileEditorCard } from "@/components/ProfileEditorCard";

export default function BuyerProfilePage() {
  return (
    <DashboardShell
      role="buyer"
      title="Buyer Profile"
      subtitle="Update your personal details and contact information."
    >
      <ProfileEditorCard />
    </DashboardShell>
  );
}

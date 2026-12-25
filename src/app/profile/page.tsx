"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicShell } from "@/components/PublicShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

function ProfileContent() {
  const { user, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setImage(user.image ?? "");
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      });
      await refreshUser();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Account</p>
        <h1 className="heading-display mt-1 text-4xl text-foreground">Your Profile</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
          <img
            src={
              image ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=111315&color=FAF9F6`
            }
            alt={name}
            className="h-16 w-16 rounded-full border border-border object-cover"
          />
          <div>
            <p className="text-base font-semibold text-foreground">{user?.email}</p>
            <div className="mt-1 flex items-center gap-2 font-mono text-xs">
              <span className="rounded-md bg-surface-muted px-2 py-0.5 uppercase text-foreground">
                Role: {user?.role}
              </span>
              <span className="rounded-md bg-success/10 px-2 py-0.5 uppercase text-success">
                Status: {user?.status}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 0100"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-image" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Profile Image URL
          </label>
          <input
            id="profile-image"
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </div>

        <div>
          <label htmlFor="profile-bio" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell buyers or creators a bit about yourself..."
            className="mt-1.5 w-full rounded-lg border border-border bg-background p-3.5 text-sm text-foreground outline-none focus:border-accent"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <PublicShell>
      <ProtectedRoute>
        <ProfileContent />
      </ProtectedRoute>
    </PublicShell>
  );
}

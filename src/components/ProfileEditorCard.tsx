"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Loader2, Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export function ProfileEditorCard() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  async function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas not supported."));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    try {
      setUploadingImage(true);
      if (apiKey) {
        try {
          const formData = new FormData();
          formData.append("image", file);
          const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
            method: "POST",
            body: formData,
          });
          const json = await res.json();
          if (res.ok && json?.data?.url) {
            setImage(json.data.url);
            toast.success("Profile photo uploaded.");
            return;
          }
        } catch {
          // Fall back to compressed local data URL below.
        }
      }
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setImage(dataUrl);
      toast.success("Profile photo ready. Click Save Changes to persist.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process image.");
    } finally {
      setUploadingImage(false);
    }
  }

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
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl rounded-2xl border border-border bg-surface p-6 space-y-5"
    >
      <div className="flex items-center gap-4 border-b border-border pb-5">
        <img
          src={
            image ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "U")}&background=111315&color=FAF9F6`
          }
          alt={name}
          className="h-14 w-14 rounded-full border border-border object-cover"
        />
        <div>
          <p className="text-sm font-semibold text-foreground">{user?.email}</p>
          <div className="mt-1 flex items-center gap-2 font-mono text-[11px]">
            <span className="rounded bg-surface-muted px-2 py-0.5 uppercase">
              Role: {user?.role}
            </span>
            <span className="rounded bg-success/10 px-2 py-0.5 uppercase text-success">
              Status: {user?.status}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div>
          <label
            htmlFor="profile-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Phone
          </label>
          <input
            id="profile-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="profile-image"
            className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Profile Image URL or Device Upload
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:border-accent transition-colors">
            {uploadingImage ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-accent" />
            )}
            <span>{uploadingImage ? "Processing..." : "Upload Photo"}</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>
        <input
          id="profile-image"
          type="text"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://... or upload from device"
          className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-accent"
        />
      </div>

      <div>
        <label
          htmlFor="profile-bio"
          className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Bio
        </label>
        <textarea
          id="profile-bio"
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-accent"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Changes
      </button>
    </form>
  );
}

"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { authClient, getDashboardPathByRole } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoMode, setPhotoMode] = useState<"url" | "upload">("url");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase;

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

  async function handleImgbbUpload(e: ChangeEvent<HTMLInputElement>) {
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
            setImageUrl(json.data.url);
            toast.success("Profile photo uploaded.");
            return;
          }
        } catch {
          // Fall back to compressed local data URL below.
        }
      }

      const dataUrl = await resizeImageToDataUrl(file, 256);
      setImageUrl(dataUrl);
      toast.success("Profile photo ready.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process image.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!imageUrl.trim()) {
      toast.error("Please provide a profile photo URL or upload an image.");
      return;
    }
    if (!isPasswordValid) {
      toast.error(
        "Password must be at least 6 characters and include 1 uppercase and 1 lowercase letter.",
      );
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: imageUrl.trim(),
      });

      if (error) {
        toast.error(error.message || "Registration failed. Please try again.");
        return;
      }

      const profile = await refreshUser();
      toast.success("Account created! Welcome to PixelMart.");
      router.replace(getDashboardPathByRole(profile?.role ?? "buyer"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center bg-background px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="heading-display mt-5 text-3xl text-foreground">Create your account</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Join PixelMart as a Buyer and start collecting digital assets.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina Rahman"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Profile Photo
              </span>
              <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPhotoMode("url")}
                  className={`rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                    photoMode === "url" ? "bg-foreground text-background" : "text-muted-foreground"
                  }`}
                >
                  Image URL
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoMode("upload")}
                  className={`rounded px-2 py-0.5 font-medium transition-colors cursor-pointer ${
                    photoMode === "upload" ? "bg-foreground text-background" : "text-muted-foreground"
                  }`}
                >
                  Upload
                </button>
              </div>
            </div>

            {photoMode === "url" ? (
              <div className="relative mt-1.5">
                <ImageIcon className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="w-full rounded-lg border border-border bg-background pl-9 pr-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
                />
              </div>
            ) : (
              <div className="mt-1.5 flex items-center gap-3">
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Selected profile preview"
                    className="h-11 w-11 shrink-0 rounded-full border border-border object-cover"
                  />
                )}
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground hover:border-accent transition-colors">
                  {uploadingImage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-accent" />
                      <span>Processing photo...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>{imageUrl ? "Photo ready (click to replace)" : "Choose image from device"}</span>
                    </>
                  )}
                  <input type="file" accept="image/*" onChange={handleImgbbUpload} className="hidden" />
                </label>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars, upper & lowercase"
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 pr-10 text-sm text-foreground outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <ul className="mt-2 space-y-1 text-xs">
              <PasswordRule met={hasMinLength} label="At least 6 characters" />
              <PasswordRule met={hasUppercase} label="At least one uppercase letter" />
              <PasswordRule met={hasLowercase} label="At least one lowercase letter" />
            </ul>
          </div>

          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function PasswordRule({ met, label }: { met: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-1.5 ${met ? "text-success" : "text-muted-foreground"}`}>
      {met ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
      <span>{label}</span>
    </li>
  );
}

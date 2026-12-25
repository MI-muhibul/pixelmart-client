"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types/marketplace";

const FILE_TYPES = ["ZIP", "FIG", "PDF", "PSD", "PPTX", "HTML", "JSON", "MP4"];

export default function SellerAddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [previewImages, setPreviewImages] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tags, setTags] = useState("");
  const [fileType, setFileType] = useState("ZIP");
  const [fileSize, setFileSize] = useState("");
  const [productFile, setProductFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => {
        setCategories(res.data);
        if (res.data[0]) setCategory(res.data[0].name);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!productFile) {
      toast.error("Please upload your digital product file.");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("category", category);
      formData.append("shortDescription", shortDescription.trim());
      formData.append("fullDescription", fullDescription.trim());
      formData.append("thumbnail", thumbnail.trim());
      formData.append(
        "previewImages",
        JSON.stringify(
          previewImages
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      );
      formData.append("price", price);
      if (discountPrice) formData.append("discountPrice", discountPrice);
      formData.append(
        "tags",
        JSON.stringify(
          tags
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      );
      formData.append("fileType", fileType);
      formData.append("fileSize", fileSize.trim());
      formData.append("productFile", productFile);

      await apiFetch("/api/products", {
        method: "POST",
        body: formData,
      });

      toast.success("Product submitted! Status is Pending Admin approval.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell
      role="seller"
      title="Add Digital Product"
      subtitle="Upload a new asset for Admin review and marketplace listing."
    >
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Product Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aurora SaaS UI Kit"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Category
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            >
              {categories.length === 0 && <option value="UI Kits">UI Kits</option>}
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Short Description
          </label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="A clean, responsive 120-screen SaaS design system for Figma."
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Full Description
          </label>
          <textarea
            rows={4}
            required
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed breakdown of included files, features, and licensing..."
            className="mt-1.5 w-full rounded-lg border border-border bg-background p-3.5 text-sm outline-none focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Thumbnail Image URL
            </label>
            <input
              type="url"
              required
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Preview Image URLs (comma-separated)
            </label>
            <input
              type="text"
              value={previewImages}
              onChange={(e) => setPreviewImages(e.target.value)}
              placeholder="https://..., https://..."
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Regular Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Discount Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="Optional"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              File Type
            </label>
            <select
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            >
              {FILE_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              File Size
            </label>
            <input
              type="text"
              required
              value={fileSize}
              onChange={(e) => setFileSize(e.target.value)}
              placeholder="24 MB"
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="figma, saas, dashboard, tailwind"
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Digital Product File (Stored Privately)
          </label>
          <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-5 text-sm text-muted-foreground hover:border-accent transition-colors">
            <Upload className="h-4 w-4 text-accent" />
            <span>
              {productFile
                ? `${productFile.name} (${(productFile.size / (1024 * 1024)).toFixed(2)} MB)`
                : "Choose .zip, .fig, .pdf, .psd, .pptx, .json, or .mp4 (max 50MB)"}
            </span>
            <input
              type="file"
              onChange={(e) => setProductFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Product for Approval
        </button>
      </form>
    </DashboardShell>
  );
}

"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ImageUploaderProps {
  images: Array<{ url: string; caption?: string }>;
  onChange: (images: Array<{ url: string; caption?: string }>) => void;
  maxImages?: number;
  label?: string;
}

export function ImageUploader({
  images,
  onChange,
  maxImages = 5,
  label = "Upload Screenshots (JPG, PNG, WEBP · Max 5MB)",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      setError(`Maximum ${maxImages} images allowed.`);
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      const uploaded: Array<{ url: string; caption?: string }> = [];
      for (const file of selected) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error("Only JPG, PNG, and WEBP images are supported.");
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Each image must be 5MB or smaller.");
        }
        const formData = new FormData();
        formData.append("file", file);
        const res = await apiFetch<{ url: string }>("/uploads/image", {
          method: "POST",
          body: formData,
        });
        uploaded.push({ url: res.url, caption: file.name.replace(/\.[^/.]+$/, "") });
      }
      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <span className="font-label text-label-md text-on-surface">{label}</span>
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {images.length} / {maxImages}
        </span>
      </div>

      {images.length < maxImages && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex items-center justify-center gap-2 border border-dashed border-divider-line bg-pure-white px-4 py-5 font-label text-label-md text-on-surface hover:border-primary hover:bg-primary-tint/30 transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              Uploading to Cloudinary...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-primary" />
              Click to select image{maxImages > 1 ? "s" : ""}
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={maxImages > 1}
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />

      {error && (
        <p role="alert" className="font-body text-body-sm text-error">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="relative border border-divider-line bg-pure-white p-1.5"
            >
              <img
                src={img.url}
                alt={img.caption || `Project screenshot ${idx + 1}`}
                className="w-full h-28 object-cover"
              />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => removeAt(idx)}
                className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-dark-surface text-pure-white flex items-center justify-center hover:bg-primary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

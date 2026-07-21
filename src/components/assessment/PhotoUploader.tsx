"use client";

import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { cn } from "@/lib/utils";
import { Upload, X, ImageIcon } from "lucide-react";

interface Props {
  label: string;
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
}

const MAX_MB = 15;
const MAX_DIMENSION = 1440;
const JPEG_QUALITY = 0.82;

function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        const scale = MAX_DIMENSION / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      URL.revokeObjectURL(url);
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load image"));
    };
    img.src = url;
  });
}

export function PhotoUploader({ label, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File | undefined) => {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Image must be under ${MAX_MB}MB.`);
      return;
    }
    try {
      const resized = await resizeImage(file);
      onChange(resized);
    } catch {
      setError("Could not process that image. Try another.");
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
    e.target.value = "";
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={onInput}
        className="hidden"
      />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={cn(
          "relative aspect-[4/5] w-full rounded-2xl border-2 border-dashed transition-all overflow-hidden",
          dragOver ? "border-primary bg-primary-soft" : "border-border bg-surface",
          value && "border-solid border-primary/30",
        )}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={label} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex gap-2 p-3 bg-gradient-to-t from-foreground/60 to-transparent">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex-1 h-9 rounded-full bg-card/95 text-xs font-medium text-foreground hover:bg-card"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange(undefined)}
                aria-label="Remove"
                className="h-9 w-9 rounded-full bg-card/95 text-foreground hover:bg-card grid place-items-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-6 hover:bg-primary-soft/40 transition-colors"
          >
            <div className="h-12 w-12 rounded-full bg-primary-soft grid place-items-center text-primary">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">{label}</div>
              <div className="text-xs text-muted-foreground mt-1">Drag & drop or click to upload</div>
              <div className="text-[11px] text-muted-foreground mt-2 flex items-center justify-center gap-1">
                <ImageIcon className="h-3 w-3" /> JPG or PNG · up to {MAX_MB}MB
              </div>
            </div>
          </button>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}

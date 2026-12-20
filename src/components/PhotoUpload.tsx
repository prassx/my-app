"use client";

import { useRef, type ChangeEvent } from "react";
import { Camera, CheckCircle2, LoaderCircle } from "lucide-react";

export function PhotoUpload({
  preview,
  uploading,
  onFile,
  label,
  hint,
  changeLabel,
  uploadingLabel,
  uploadedLabel,
}: {
  preview: string;
  uploading: boolean;
  onFile: (e: ChangeEvent<HTMLInputElement>) => void;
  label: string;
  hint: string;
  changeLabel: string;
  uploadingLabel: string;
  uploadedLabel: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="sr-only"
        onChange={onFile}
      />
      {preview ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="" className="aspect-[16/10] w-full bg-paper-2 object-cover" />
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2">
              {uploading ? (
                <LoaderCircle className="h-4 w-4 animate-spin text-kesar" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-neem" />
              )}
              {uploading ? uploadingLabel : uploadedLabel}
            </span>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-kesar hover:text-kesar"
            >
              {changeLabel}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-paper-2/50 p-6 text-center transition hover:border-kesar hover:bg-kesar-soft/30"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-kesar text-white shadow-sm">
            <Camera className="h-6 w-6" />
          </span>
          <span className="text-sm font-semibold text-ink">{label}</span>
          <span className="max-w-sm text-xs text-ink-3">{hint}</span>
        </button>
      )}
    </div>
  );
}

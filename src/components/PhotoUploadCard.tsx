"use client";

import React, { useId, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import type { PhotoSlot } from "@/types/report";
import { validateImageFile } from "@/utils/validation";

interface PhotoUploadCardProps {
  slotNumber: 1 | 2;
  title: string;
  subtitle: string;
  photo: PhotoSlot | null;
  onSelectFile: (file: File) => Promise<void>;
  onRemove: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PhotoUploadCard({
  slotNumber,
  title,
  subtitle,
  photo,
  onSelectFile,
  onRemove,
}: PhotoUploadCardProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function processFileList(files: FileList | null) {
    if (!files || files.length === 0) return;

    if (files.length > 1) {
      setUploadError("Please upload only one photograph in this box.");
      return;
    }

    const file = files[0];
    const validationError = validateImageFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError(null);
    setIsLoading(true);
    try {
      await onSelectFile(file);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Could not read this image file. Please try another photograph."
      );
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    await processFileList(e.dataTransfer.files);
  }

  function openFileBrowser() {
    fileInputRef.current?.click();
  }

  return (
    <div className="flex flex-col rounded-2xl border border-[#E2D8CC] bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#711B2B]/10 px-2.5 py-0.5 text-xs font-semibold text-[#711B2B]">
            Photo {slotNumber} of 2
          </span>
          <h3 className="mt-1.5 text-base font-bold text-[#252525]">{title}</h3>
          <p className="text-xs text-[#6E625D]">{subtitle}</p>
        </div>
        {photo && (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            Ready
          </span>
        )}
      </div>

      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => void processFileList(e.target.files)}
        className="sr-only"
      />

      {photo ? (
        <div className="flex flex-1 flex-col gap-3">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => void handleDrop(e)}
            className={`relative aspect-[3/2] w-full overflow-hidden rounded-xl border bg-[#F7F5F3] transition ${
              isDragging
                ? "border-2 border-dashed border-[#711B2B] opacity-85"
                : "border-[#DDD3C8]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.previewUrl}
              alt={`${title} preview`}
              className="h-full w-full object-cover"
            />
            {isDragging && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#711B2B]/75 text-sm font-semibold text-white">
                Drop image to replace Photo {slotNumber}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F5F3] px-3 py-2 text-xs text-[#6E625D]">
            <span className="max-w-[200px] truncate font-medium text-[#252525]">
              {photo.file.name}
            </span>
            <span>
              {photo.width} × {photo.height} px • {formatBytes(photo.file.size)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={openFileBrowser}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#711B2B]/30 bg-white px-3 py-2 text-xs font-semibold text-[#711B2B] transition hover:bg-[#711B2B]/5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace Photo
            </button>
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onRemove();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={openFileBrowser}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openFileBrowser();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={(e) => void handleDrop(e)}
          className={`flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-10 text-center transition focus:outline-none focus:ring-2 focus:ring-[#711B2B]/30 ${
            isDragging
              ? "border-[#711B2B] bg-[#711B2B]/5"
              : "border-[#D7CBBF] bg-[#FAF8F6] hover:border-[#711B2B]/60 hover:bg-[#F7F3EE]"
          }`}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#711B2B]/10 text-[#711B2B]">
            {isLoading ? (
              <ImagePlus className="h-6 w-6 animate-pulse" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>
          <p className="text-sm font-semibold text-[#252525]">
            {isLoading
              ? "Loading photograph..."
              : `Drag & drop Photo ${slotNumber} here`}
          </p>
          <p className="mt-1 text-xs text-[#6E625D]">
            or{" "}
            <span className="font-semibold text-[#711B2B] underline underline-offset-2">
              browse from device
            </span>
          </p>
          <p className="mt-3 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#6E625D] ring-1 ring-[#E2D8CC]">
            JPG, JPEG, PNG, WEBP • Original quality preserved
          </p>
        </div>
      )}

      {uploadError && (
        <p
          role="alert"
          className="mt-2.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 ring-1 ring-red-200"
        >
          {uploadError}
        </p>
      )}
    </div>
  );
}

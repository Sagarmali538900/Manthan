"use client";

import React from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Pencil,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type { GeneratedCollage, ParsedDailyReport } from "@/types/report";

interface CollagePreviewSectionProps {
  collage: GeneratedCollage | null;
  report: ParsedDailyReport | null;
  isGenerating: boolean;
  onRegenerate: () => void;
  onEditDetails: () => void;
  onDownloadPng: () => void;
  onDownloadJpg: () => void;
  onClearForm: () => void;
}

export function CollagePreviewSection({
  collage,
  report,
  isGenerating,
  onRegenerate,
  onEditDetails,
  onDownloadPng,
  onDownloadJpg,
  onClearForm,
}: CollagePreviewSectionProps) {
  if (!collage || !report) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E2D8CC] bg-white px-6 py-16 text-center shadow-sm">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#711B2B]/10 text-[#711B2B]">
          <ImageIcon className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-[#252525]">
          No Collage Generated Yet
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-[#6E625D]">
          Complete all 3 locations and upload 6 photographs in Create Report, then click{" "}
          <span className="font-semibold text-[#711B2B]">
            GENERATE MANTHAN REPORT
          </span>
          .
        </p>
        <button
          type="button"
          onClick={onEditDetails}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#711B2B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E1624]"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to Create Report
        </button>
      </div>
    );
  }

  const locationSummary = report.locations
    .map((loc) => loc.locationName)
    .join(" • ");

  return (
    <div className="space-y-6">
      {/* Preview Action Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E2D8CC] bg-white p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Ready for Export
            </span>
            <span className="rounded-full bg-[#FAF6ED] px-3 py-1 text-xs font-semibold text-[#711B2B] ring-1 ring-[#C9A45C]/50">
              {collage.width} × {collage.height} px • 16:9 • 3 Locations (6 Photos)
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#252525]">
            {locationSummary}
          </h2>
          <p className="text-xs text-[#6E625D]">
            {report.formattedDate} • Total Jain Families:{" "}
            <span className="font-semibold text-[#252525]">
              {report.totalFamilies.toLocaleString("en-IN")}
            </span>{" "}
            • Total Attendees:{" "}
            <span className="font-semibold text-[#252525]">
              {report.grandTotalAttendees.toLocaleString("en-IN")}
            </span>{" "}
            • File:{" "}
            <code className="rounded bg-[#F7F5F3] px-1.5 py-0.5 font-mono text-[#252525]">
              {collage.baseFilename}
            </code>
          </p>
        </div>

        {/* Primary Download & Workflow Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onDownloadPng}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#711B2B] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#5E1624]"
          >
            <Download className="h-4 w-4 text-[#E6CA8E]" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={onDownloadJpg}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#711B2B] bg-white px-4 py-2.5 text-sm font-bold text-[#711B2B] transition hover:bg-[#711B2B]/5"
          >
            <Download className="h-4 w-4" />
            Download JPG
          </button>
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD3C8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#252525] transition hover:bg-[#F7F5F3] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            {isGenerating ? "Regenerating..." : "Regenerate"}
          </button>
          <button
            type="button"
            onClick={onEditDetails}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD3C8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#252525] transition hover:bg-[#F7F5F3]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Details
          </button>
          <button
            type="button"
            onClick={onClearForm}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Form
          </button>
        </div>
      </div>

      {/* Exact 1920x1080 Rendered Canvas Output Preview */}
      <div className="rounded-2xl border border-[#E2D8CC] bg-white p-3 shadow-sm sm:p-5">
        <div className="overflow-hidden rounded-xl border border-[#DDD3C8] bg-[#F7F5F3] shadow-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={collage.previewUrl}
            alt={`MANTHAN Program Update 3-location collage for ${locationSummary}`}
            width={1920}
            height={1080}
            className="block h-auto w-full select-none"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E625D]">
          <span>
            Exact 1920 × 1080 HTML Canvas output shown above. Downloaded PNG and JPG files match this preview pixel-for-pixel.
          </span>
          <span className="font-semibold text-[#711B2B]">
            Ready for a new day&apos;s collage? Click &ldquo;Clear Form&rdquo; after downloading.
          </span>
        </div>
      </div>
    </div>
  );
}

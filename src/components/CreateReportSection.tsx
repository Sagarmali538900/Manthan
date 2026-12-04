"use client";

import React from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileText,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type {
  LocationReportForm,
  ThreeLocationForms,
  ThreeLocationPhotos,
} from "@/types/report";
import { formatDateDdMmmYyyy } from "@/utils/date";
import type { DailyReportValidationResult } from "@/utils/validation";
import { LocationFormCard } from "@/components/LocationFormCard";

interface CreateReportSectionProps {
  resetKey: number;
  date: string;
  locations: ThreeLocationForms;
  photos: ThreeLocationPhotos;
  validation: DailyReportValidationResult;
  isGenerating: boolean;
  generationError: string | null;
  onDateChange: (nextDate: string) => void;
  onLocationFieldChange: <K extends keyof LocationReportForm>(
    index: 0 | 1 | 2,
    field: K,
    value: LocationReportForm[K]
  ) => void;
  onSelectPhoto: (
    locIndex: 0 | 1 | 2,
    photoIndex: 0 | 1,
    file: File
  ) => Promise<void>;
  onRemovePhoto: (locIndex: 0 | 1 | 2, photoIndex: 0 | 1) => void;
  onGenerate: () => void;
  onClearForm: () => void;
  onLoadSample: () => void;
}

export function CreateReportSection({
  resetKey,
  date,
  locations,
  photos,
  validation,
  isGenerating,
  generationError,
  onDateChange,
  onLocationFieldChange,
  onSelectPhoto,
  onRemovePhoto,
  onGenerate,
  onClearForm,
  onLoadSample,
}: CreateReportSectionProps) {
  const formattedDateDisplay = date ? formatDateDdMmmYyyy(date) : "Select date";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validation.isValid || isGenerating) return;
    onGenerate();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Shared Date + Overall Progress + Quick Actions */}
      <div className="rounded-2xl border border-[#E2D8CC] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[#EFE9E1] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#252525]">
              Create Daily 3-Location Collage (6 Photographs)
            </h2>
            <p className="text-xs text-[#6E625D]">
              Enter details and upload 2 photographs for each of the 3 locations. All data stays temporarily in browser memory only.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C] bg-[#FAF6ED] px-3.5 py-2 text-xs font-semibold text-[#711B2B] transition hover:bg-[#F3E9D2]"
            >
              <FileText className="h-3.5 w-3.5" />
              Fill Sample Data (3 Locations)
            </button>
            <button
              type="button"
              onClick={onClearForm}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#252525] transition hover:border-[#711B2B]/40 hover:bg-[#F7F5F3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Form
            </button>
          </div>
        </div>

        {/* Shared Visit Date & Daily Summary Stats */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <label
              htmlFor="report-date"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#252525]"
            >
              <Calendar className="h-4 w-4 text-[#711B2B]" />
              Shared Visit Date <span className="text-[#711B2B]">*</span>
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="report-date"
                type="date"
                value={date}
                onChange={(e) => onDateChange(e.target.value)}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#252525] transition focus:outline-none focus:ring-2 ${
                  validation.dateError
                    ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                    : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
                }`}
              />
              <span className="shrink-0 rounded-xl border border-[#C9A45C]/60 bg-[#FAF6ED] px-3 py-2.5 text-xs font-bold text-[#711B2B]">
                {formattedDateDisplay}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 lg:col-span-7">
            <div className="rounded-xl border border-[#E2D8CC] bg-[#FAF8F6] px-3 py-2.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#6E625D]">
                Photos Uploaded
              </span>
              <span
                data-testid="total-photos-status"
                className={`mt-0.5 block text-lg font-extrabold tabular-nums ${
                  validation.totalUploadedPhotos === 6
                    ? "text-emerald-700"
                    : "text-[#711B2B]"
                }`}
              >
                {validation.totalUploadedPhotos}/6
              </span>
            </div>
            <div className="rounded-xl border border-[#E2D8CC] bg-[#FAF8F6] px-3 py-2.5">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#6E625D]">
                Day Jain Families
              </span>
              <span className="mt-0.5 block text-lg font-extrabold tabular-nums text-[#252525]">
                {validation.totalFamilies.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="rounded-xl border border-[#C9A45C] bg-[#711B2B] px-3 py-2.5 text-white">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-[#E6CA8E]">
                Day Attendees
              </span>
              <span
                data-testid="grand-total-attendees"
                className="mt-0.5 block text-lg font-extrabold tabular-nums"
              >
                {validation.grandTotalAttendees.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Three Independent Location Forms */}
      {([0, 1, 2] as const).map((locIdx) => (
        <LocationFormCard
          key={`${locIdx}-${resetKey}`}
          index={locIdx}
          form={locations[locIdx]}
          photos={photos[locIdx]}
          validation={validation.locationResults[locIdx]}
          onFieldChange={onLocationFieldChange}
          onSelectPhoto={onSelectPhoto}
          onRemovePhoto={onRemovePhoto}
        />
      ))}

      {/* Validation Summary & Primary CTA */}
      <section className="rounded-2xl border border-[#E2D8CC] bg-white p-5 shadow-sm sm:p-6">
        {generationError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{generationError}</span>
          </div>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            {validation.isValid ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                <span>
                  All 3 locations and 6/6 photographs are ready to generate your 1920 × 1080 collage.
                </span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#711B2B]">
                  Remaining items ({validation.missingChecklist.length}):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {validation.missingChecklist.slice(0, 10).map((item) => (
                    <span
                      key={item}
                      className="rounded-lg bg-[#F7F5F3] px-2.5 py-1 text-xs font-medium text-[#6E625D] ring-1 ring-[#E2D8CC]"
                    >
                      {item}
                    </span>
                  ))}
                  {validation.missingChecklist.length > 10 && (
                    <span className="rounded-lg bg-[#FAF6ED] px-2.5 py-1 text-xs font-semibold text-[#711B2B]">
                      +{validation.missingChecklist.length - 10} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!validation.isValid || isGenerating}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#711B2B] px-7 py-3.5 text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-[#5E1624] focus:outline-none focus:ring-2 focus:ring-[#711B2B]/40 disabled:cursor-not-allowed disabled:bg-[#C9BEB9] disabled:text-white/90"
          >
            <Sparkles className="h-4.5 w-4.5 text-[#E6CA8E]" />
            {isGenerating ? "GENERATING COLLAGE..." : "GENERATE MANTHAN REPORT"}
          </button>
        </div>
      </section>
    </form>
  );
}

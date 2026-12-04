"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileText,
  Home,
  MapPin,
  Mic,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { LOCATION_NUMBER_PRESETS } from "@/constants/indianStates";
import type { PhotoSlot, TourReportForm } from "@/types/report";
import { formatDateDdMmmYyyy } from "@/utils/date";
import type { FormValidationResult } from "@/utils/validation";
import { PhotoUploadCard } from "@/components/PhotoUploadCard";
import { StateCombobox } from "@/components/StateCombobox";

interface CreateReportSectionProps {
  form: TourReportForm;
  photo1: PhotoSlot | null;
  photo2: PhotoSlot | null;
  validation: FormValidationResult;
  isGenerating: boolean;
  generationError: string | null;
  onFieldChange: <K extends keyof TourReportForm>(
    field: K,
    value: TourReportForm[K]
  ) => void;
  onSelectPhoto1: (file: File) => Promise<void>;
  onSelectPhoto2: (file: File) => Promise<void>;
  onRemovePhoto1: () => void;
  onRemovePhoto2: () => void;
  onGenerate: () => void;
  onClearForm: () => void;
  onLoadSample: () => void;
}

function sanitizeWholeNumberInput(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function CreateReportSection({
  form,
  photo1,
  photo2,
  validation,
  isGenerating,
  generationError,
  onFieldChange,
  onSelectPhoto1,
  onSelectPhoto2,
  onRemovePhoto1,
  onRemovePhoto2,
  onGenerate,
  onClearForm,
  onLoadSample,
}: CreateReportSectionProps) {
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<keyof TourReportForm, boolean>>
  >({});

  const uploadedPhotoCount = (photo1 ? 1 : 0) + (photo2 ? 1 : 0);
  const formattedDateDisplay = form.date
    ? formatDateDdMmmYyyy(form.date)
    : "Select date";

  function markTouched(field: keyof TourReportForm) {
    setTouchedFields((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function getError(field: keyof TourReportForm): string | undefined {
    return touchedFields[field] ? validation.fieldErrors[field] : undefined;
  }

  function handleNumericChange(
    field: "jainFamilies" | "maleAttendees" | "femaleAttendees" | "youthAttendees",
    raw: string
  ) {
    onFieldChange(field, sanitizeWholeNumberInput(raw));
  }

  function preventInvalidNumberKeys(e: React.KeyboardEvent<HTMLInputElement>) {
    if (["-", "+", "e", "E", "."].includes(e.key)) {
      e.preventDefault();
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouchedFields({
      date: true,
      state: true,
      locationName: true,
      locationNumber: true,
      pravaktaName: true,
      jainFamilies: true,
      maleAttendees: true,
      femaleAttendees: true,
      youthAttendees: true,
    });
    if (!validation.isValid || isGenerating) return;
    onGenerate();
  }

  function handleResetClick() {
    setTouchedFields({});
    onClearForm();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E2D8CC] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-lg font-bold text-[#252525]">
            Create Location Update Report
          </h2>
          <p className="text-xs text-[#6E625D]">
            All entries stay temporarily in browser memory only. Nothing is saved or uploaded.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C] bg-[#FAF6ED] px-3.5 py-2 text-xs font-semibold text-[#711B2B] transition hover:bg-[#F3E9D2]"
          >
            <FileText className="h-3.5 w-3.5" />
            Fill Sample Data
          </button>
          <button
            type="button"
            onClick={handleResetClick}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#252525] transition hover:border-[#711B2B]/40 hover:bg-[#F7F5F3]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Form
          </button>
        </div>
      </div>

      {/* Section A & B: Tour Information */}
      <section className="rounded-2xl border border-[#E2D8CC] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E1] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#711B2B]/10 text-[#711B2B]">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#252525]">
                Tour &amp; Location Details
              </h3>
              <p className="text-xs text-[#6E625D]">
                Enter visit date, location, Pravakta name, and Jain families covered
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#C9A45C]/50 bg-[#FAF6ED] px-3.5 py-1.5 text-xs font-semibold text-[#711B2B]">
            <Calendar className="h-3.5 w-3.5 text-[#C9A45C]" />
            <span>Collage Date: {formattedDateDisplay}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Date */}
          <div>
            <label
              htmlFor="report-date"
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Visit Date <span className="text-[#711B2B]">*</span>
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="report-date"
                type="date"
                value={form.date}
                onChange={(e) => onFieldChange("date", e.target.value)}
                onBlur={() => markTouched("date")}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#252525] transition focus:outline-none focus:ring-2 ${
                  getError("date")
                    ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                    : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
                }`}
              />
              <span className="shrink-0 rounded-xl border border-[#E2D8CC] bg-[#F7F5F3] px-3 py-2.5 text-xs font-semibold text-[#252525]">
                {formattedDateDisplay}
              </span>
            </div>
            {getError("date") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("date")}
              </p>
            )}
          </div>

          {/* State */}
          <div onBlur={() => markTouched("state")}>
            <StateCombobox
              value={form.state}
              onChange={(val) => onFieldChange("state", val)}
              error={getError("state")}
            />
          </div>

          {/* Location Name */}
          <div>
            <label
              htmlFor="location-name"
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Location Name <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id="location-name"
              type="text"
              value={form.locationName}
              onChange={(e) => onFieldChange("locationName", e.target.value)}
              onBlur={() => markTouched("locationName")}
              placeholder="e.g., Narayanpur"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("locationName")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("locationName") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("locationName")}
              </p>
            )}
          </div>

          {/* Location Number */}
          <div>
            <label
              htmlFor="location-number"
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Location Number <span className="text-[#711B2B]">*</span>
            </label>
            <div className="mb-2 flex flex-wrap gap-2">
              {LOCATION_NUMBER_PRESETS.map((preset) => {
                const active = form.locationNumber.trim() === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onFieldChange("locationNumber", preset)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "bg-[#711B2B] text-white shadow-xs"
                        : "border border-[#DDD3C8] bg-[#F7F5F3] text-[#252525] hover:border-[#711B2B]/40"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="location-number"
              type="text"
              value={form.locationNumber}
              onChange={(e) => onFieldChange("locationNumber", e.target.value)}
              onBlur={() => markTouched("locationNumber")}
              placeholder="Select preset above or type custom (e.g., Location 4)"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("locationNumber")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("locationNumber") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("locationNumber")}
              </p>
            )}
          </div>

          {/* Pravakta Name */}
          <div>
            <label
              htmlFor="pravakta-name"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#252525]"
            >
              <Mic className="h-3.5 w-3.5 text-[#711B2B]" />
              Pravakta Name <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id="pravakta-name"
              type="text"
              value={form.pravaktaName}
              onChange={(e) => onFieldChange("pravaktaName", e.target.value)}
              onBlur={() => markTouched("pravaktaName")}
              placeholder="e.g., Shri Amar Gandhiji"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("pravaktaName")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("pravaktaName") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("pravaktaName")}
              </p>
            )}
          </div>

          {/* Number of Jain Families */}
          <div>
            <label
              htmlFor="jain-families"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#252525]"
            >
              <Home className="h-3.5 w-3.5 text-[#711B2B]" />
              Number of Jain Families <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id="jain-families"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={form.jainFamilies}
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) => handleNumericChange("jainFamilies", e.target.value)}
              onBlur={() => markTouched("jainFamilies")}
              placeholder="e.g., 67"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("jainFamilies")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("jainFamilies") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("jainFamilies")}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section C: Attendee Information */}
      <section className="rounded-2xl border border-[#E2D8CC] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E1] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#711B2B]/10 text-[#711B2B]">
              <Users className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#252525]">
                Attendee Statistics
              </h3>
              <p className="text-xs text-[#6E625D]">
                Total Attendees is calculated automatically (Male + Female + Youth)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="attendees-male"
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Male <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id="attendees-male"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={form.maleAttendees}
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) => handleNumericChange("maleAttendees", e.target.value)}
              onBlur={() => markTouched("maleAttendees")}
              placeholder="e.g., 40"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base font-semibold text-[#252525] placeholder:font-normal placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("maleAttendees")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("maleAttendees") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("maleAttendees")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="attendees-female"
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Female <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id="attendees-female"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={form.femaleAttendees}
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) =>
                handleNumericChange("femaleAttendees", e.target.value)
              }
              onBlur={() => markTouched("femaleAttendees")}
              placeholder="e.g., 55"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base font-semibold text-[#252525] placeholder:font-normal placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("femaleAttendees")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("femaleAttendees") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("femaleAttendees")}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="attendees-youth"
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Youth <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id="attendees-youth"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={form.youthAttendees}
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) => handleNumericChange("youthAttendees", e.target.value)}
              onBlur={() => markTouched("youthAttendees")}
              placeholder="e.g., 15"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base font-semibold text-[#252525] placeholder:font-normal placeholder:text-[#8E827C] transition focus:outline-none focus:ring-2 ${
                getError("youthAttendees")
                  ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                  : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
              }`}
            />
            {getError("youthAttendees") && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {getError("youthAttendees")}
              </p>
            )}
          </div>

          {/* Prominent Auto-Calculated Total */}
          <div className="flex flex-col justify-center rounded-2xl border-2 border-[#C9A45C] bg-[#711B2B] px-4 py-3 text-white shadow-sm">
            <span className="text-[11px] font-bold tracking-wider text-[#E6CA8E] uppercase">
              Total Attendees
            </span>
            <span
              data-testid="total-attendees"
              className="mt-0.5 text-3xl font-extrabold tabular-nums leading-none"
            >
              {validation.totalAttendees.toLocaleString("en-IN")}
            </span>
            <span className="mt-1 text-[11px] text-white/80">
              Auto-calculated
            </span>
          </div>
        </div>
      </section>

      {/* Section D: Exactly Two Photographs */}
      <section className="rounded-2xl border border-[#E2D8CC] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9E1] pb-4">
          <div>
            <h3 className="text-base font-bold text-[#252525]">
              Event Photographs (Exactly Two Required)
            </h3>
            <p className="text-xs text-[#6E625D]">
              Upload one Main Event Photograph and one Secondary Event Photograph. No third photo is allowed.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
              uploadedPhotoCount === 2
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-[#711B2B]/10 text-[#711B2B] ring-1 ring-[#711B2B]/20"
            }`}
          >
            {uploadedPhotoCount === 2 && <CheckCircle2 className="h-3.5 w-3.5" />}
            Photos Uploaded: {uploadedPhotoCount}/2
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <PhotoUploadCard
            slotNumber={1}
            title="Photo 1 – Main Event Photograph"
            subtitle="Primary gathering, stage, or Pravakta address"
            photo={photo1}
            onSelectFile={onSelectPhoto1}
            onRemove={onRemovePhoto1}
          />
          <PhotoUploadCard
            slotNumber={2}
            title="Photo 2 – Secondary Event Photograph"
            subtitle="Audience engagement, interaction, or group moment"
            photo={photo2}
            onSelectFile={onSelectPhoto2}
            onRemove={onRemovePhoto2}
          />
        </div>
      </section>

      {/* Validation Checklist & Primary Generate CTA */}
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
                  All tour details and 2/2 photographs are ready to generate your 1920 × 1080 report.
                </span>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#711B2B]">
                  Required before generating ({validation.missingChecklist.length} remaining):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {validation.missingChecklist.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg bg-[#F7F5F3] px-2.5 py-1 text-xs font-medium text-[#6E625D] ring-1 ring-[#E2D8CC]"
                    >
                      {item}
                    </span>
                  ))}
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

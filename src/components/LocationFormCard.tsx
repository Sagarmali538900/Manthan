"use client";

import React, { useState } from "react";
import { CheckCircle2, Home, MapPin, Mic, Users } from "lucide-react";
import { LOCATION_NUMBER_PRESETS } from "@/constants/indianStates";
import type { LocationReportForm, PhotoSlot } from "@/types/report";
import type { LocationValidationResult } from "@/utils/validation";
import { PhotoUploadCard } from "@/components/PhotoUploadCard";
import { StateCombobox } from "@/components/StateCombobox";

interface LocationFormCardProps {
  index: 0 | 1 | 2;
  form: LocationReportForm;
  photos: [PhotoSlot | null, PhotoSlot | null];
  validation: LocationValidationResult;
  onFieldChange: <K extends keyof LocationReportForm>(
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
}

function sanitizeWholeNumberInput(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

function preventInvalidNumberKeys(e: React.KeyboardEvent<HTMLInputElement>) {
  if (["-", "+", "e", "E", "."].includes(e.key)) {
    e.preventDefault();
  }
}

export function LocationFormCard({
  index,
  form,
  photos,
  validation,
  onFieldChange,
  onSelectPhoto,
  onRemovePhoto,
}: LocationFormCardProps) {
  const [touched, setTouched] = useState<
    Partial<Record<keyof LocationReportForm, boolean>>
  >({});

  const locDisplayNumber = index + 1;
  const [photo1, photo2] = photos;

  function markTouched(field: keyof LocationReportForm) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function getError(field: keyof LocationReportForm): string | undefined {
    return touched[field] ? validation.fieldErrors[field] : undefined;
  }

  return (
    <section
      id={`location-card-${locDisplayNumber}`}
      className="overflow-hidden rounded-2xl border border-[#E2D8CC] bg-white shadow-sm"
    >
      {/* Maroon Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#C9A45C] bg-[#711B2B] px-5 py-3.5 text-white sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C9A45C] text-xs font-extrabold text-[#591320]">
            {locDisplayNumber}
          </span>
          <div>
            <h3 className="text-base font-bold tracking-tight">
              Location {locDisplayNumber}
              {form.locationName.trim() ? ` — ${form.locationName.trim()}` : ""}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
            Attendees:{" "}
            <span data-testid={`loc-${index}-total`} className="font-bold">
              {validation.totalAttendees.toLocaleString("en-IN")}
            </span>
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
              validation.photoCount === 2
                ? "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-300/50"
                : "bg-white/10 text-[#E6CA8E] ring-1 ring-[#C9A45C]/50"
            }`}
          >
            {validation.isValid && <CheckCircle2 className="h-3.5 w-3.5" />}
            Photos: {validation.photoCount}/2
          </span>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Location Details Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div onBlur={() => markTouched("state")}>
            <StateCombobox
              value={form.state}
              onChange={(val) => onFieldChange(index, "state", val)}
              error={getError("state")}
            />
          </div>

          <div>
            <label
              htmlFor={`loc-${index}-name`}
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#252525]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#711B2B]" />
              Location Name <span className="text-[#711B2B]">*</span>
            </label>
            <input
              id={`loc-${index}-name`}
              type="text"
              value={form.locationName}
              onChange={(e) =>
                onFieldChange(index, "locationName", e.target.value)
              }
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

          <div>
            <label
              htmlFor={`loc-${index}-number`}
              className="mb-1.5 block text-sm font-semibold text-[#252525]"
            >
              Location Number <span className="text-[#711B2B]">*</span>
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {LOCATION_NUMBER_PRESETS.map((preset) => {
                const active = form.locationNumber.trim() === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onFieldChange(index, "locationNumber", preset)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      active
                        ? "bg-[#711B2B] text-white"
                        : "border border-[#DDD3C8] bg-[#F7F5F3] text-[#252525] hover:border-[#711B2B]/40"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id={`loc-${index}-number`}
              type="text"
              value={form.locationNumber}
              onChange={(e) =>
                onFieldChange(index, "locationNumber", e.target.value)
              }
              onBlur={() => markTouched("locationNumber")}
              placeholder={`e.g., Location ${locDisplayNumber}`}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`loc-${index}-pravakta`}
                className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#252525]"
              >
                <Mic className="h-3.5 w-3.5 text-[#711B2B]" />
                Pravakta Name <span className="text-[#711B2B]">*</span>
              </label>
              <input
                id={`loc-${index}-pravakta`}
                type="text"
                value={form.pravaktaName}
                onChange={(e) =>
                  onFieldChange(index, "pravaktaName", e.target.value)
                }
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

            <div>
              <label
                htmlFor={`loc-${index}-families`}
                className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#252525]"
              >
                <Home className="h-3.5 w-3.5 text-[#711B2B]" />
                Jain Families <span className="text-[#711B2B]">*</span>
              </label>
              <input
                id={`loc-${index}-families`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.jainFamilies}
                onKeyDown={preventInvalidNumberKeys}
                onChange={(e) =>
                  onFieldChange(
                    index,
                    "jainFamilies",
                    sanitizeWholeNumberInput(e.target.value)
                  )
                }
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
        </div>

        {/* Attendee Statistics Row */}
        <div className="rounded-xl border border-[#EFE9E1] bg-[#FAF8F6] p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#711B2B]">
            <Users className="h-4 w-4" />
            <span>No. of Attendees (Location {locDisplayNumber})</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label
                htmlFor={`loc-${index}-male`}
                className="mb-1 block text-xs font-semibold text-[#252525]"
              >
                Male *
              </label>
              <input
                id={`loc-${index}-male`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.maleAttendees}
                onKeyDown={preventInvalidNumberKeys}
                onChange={(e) =>
                  onFieldChange(
                    index,
                    "maleAttendees",
                    sanitizeWholeNumberInput(e.target.value)
                  )
                }
                onBlur={() => markTouched("maleAttendees")}
                placeholder="40"
                className={`w-full rounded-xl border bg-white px-3 py-2 text-sm font-semibold text-[#252525] placeholder:font-normal placeholder:text-[#8E827C] focus:outline-none focus:ring-2 ${
                  getError("maleAttendees")
                    ? "border-red-500 focus:ring-red-200"
                    : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
                }`}
              />
            </div>

            <div>
              <label
                htmlFor={`loc-${index}-female`}
                className="mb-1 block text-xs font-semibold text-[#252525]"
              >
                Female *
              </label>
              <input
                id={`loc-${index}-female`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.femaleAttendees}
                onKeyDown={preventInvalidNumberKeys}
                onChange={(e) =>
                  onFieldChange(
                    index,
                    "femaleAttendees",
                    sanitizeWholeNumberInput(e.target.value)
                  )
                }
                onBlur={() => markTouched("femaleAttendees")}
                placeholder="55"
                className={`w-full rounded-xl border bg-white px-3 py-2 text-sm font-semibold text-[#252525] placeholder:font-normal placeholder:text-[#8E827C] focus:outline-none focus:ring-2 ${
                  getError("femaleAttendees")
                    ? "border-red-500 focus:ring-red-200"
                    : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
                }`}
              />
            </div>

            <div>
              <label
                htmlFor={`loc-${index}-youth`}
                className="mb-1 block text-xs font-semibold text-[#252525]"
              >
                Youth *
              </label>
              <input
                id={`loc-${index}-youth`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.youthAttendees}
                onKeyDown={preventInvalidNumberKeys}
                onChange={(e) =>
                  onFieldChange(
                    index,
                    "youthAttendees",
                    sanitizeWholeNumberInput(e.target.value)
                  )
                }
                onBlur={() => markTouched("youthAttendees")}
                placeholder="15"
                className={`w-full rounded-xl border bg-white px-3 py-2 text-sm font-semibold text-[#252525] placeholder:font-normal placeholder:text-[#8E827C] focus:outline-none focus:ring-2 ${
                  getError("youthAttendees")
                    ? "border-red-500 focus:ring-red-200"
                    : "border-[#DDD3C8] focus:border-[#711B2B] focus:ring-[#711B2B]/15"
                }`}
              />
            </div>

            <div className="flex flex-col justify-center rounded-xl border border-[#C9A45C] bg-[#711B2B] px-3.5 py-2 text-white">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E6CA8E]">
                Location Total
              </span>
              <span className="text-xl font-extrabold tabular-nums">
                {validation.totalAttendees.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* Two Photographs for this Location */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PhotoUploadCard
            slotNumber={1}
            title={`Location ${locDisplayNumber} • Photo 1`}
            subtitle="Main Event Photograph"
            photo={photo1}
            onSelectFile={(file) => onSelectPhoto(index, 0, file)}
            onRemove={() => onRemovePhoto(index, 0)}
          />
          <PhotoUploadCard
            slotNumber={2}
            title={`Location ${locDisplayNumber} • Photo 2`}
            subtitle="Secondary Event Photograph"
            photo={photo2}
            onSelectFile={(file) => onSelectPhoto(index, 1, file)}
            onRemove={() => onRemovePhoto(index, 1)}
          />
        </div>
      </div>
    </section>
  );
}

import type {
  LocationReportForm,
  ParsedDailyReport,
  ParsedLocationReport,
  PhotoSlot,
  ThreeLocationForms,
  ThreeLocationPhotos,
} from "@/types/report";
import {
  buildCollageBaseFilename,
  formatDateDdMmmYyyy,
  formatDateForFilename,
} from "@/utils/date";

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export function validateImageFile(file: File): string | null {
  const hasAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.test(file.name);
  const hasAllowedMime =
    !file.type || ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase());

  if (!hasAllowedExtension && !ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    return "Unsupported file format. Please upload JPG, JPEG, PNG, or WEBP images only.";
  }
  if (!hasAllowedMime) {
    return "Unsupported file type. Please upload JPG, JPEG, PNG, or WEBP images only.";
  }
  if (file.size === 0) {
    return "The selected image file is empty. Please choose a valid photograph.";
  }
  return null;
}

export type LocationFieldErrors = Partial<
  Record<keyof LocationReportForm | "photos", string>
>;

export interface LocationValidationResult {
  isValid: boolean;
  fieldErrors: LocationFieldErrors;
  missingItems: string[];
  parsed: ParsedLocationReport | null;
  totalAttendees: number;
  photoCount: number;
}

export interface DailyReportValidationResult {
  isValid: boolean;
  dateError?: string;
  locationResults: [
    LocationValidationResult,
    LocationValidationResult,
    LocationValidationResult,
  ];
  missingChecklist: string[];
  totalUploadedPhotos: number;
  readyLocationsCount: number;
  totalFamilies: number;
  grandTotalAttendees: number;
  parsed: ParsedDailyReport | null;
}

function parseNonNegativeInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
  return parsed;
}

export function validateSingleLocation(
  locIndex: number,
  form: LocationReportForm,
  photo1: PhotoSlot | null,
  photo2: PhotoSlot | null
): LocationValidationResult {
  const fieldErrors: LocationFieldErrors = {};
  const missingItems: string[] = [];
  const prefix = `Loc ${locIndex + 1}`;

  if (!form.state.trim()) {
    fieldErrors.state = "State is required.";
    missingItems.push(`${prefix}: State`);
  }
  if (!form.locationName.trim()) {
    fieldErrors.locationName = "Location name is required.";
    missingItems.push(`${prefix}: Location name`);
  }
  if (!form.locationNumber.trim()) {
    fieldErrors.locationNumber = "Location number is required.";
    missingItems.push(`${prefix}: Location number`);
  }
  if (!form.pravaktaName.trim()) {
    fieldErrors.pravaktaName = "Pravakta name is required.";
    missingItems.push(`${prefix}: Pravakta name`);
  }

  const jainFamilies = parseNonNegativeInt(form.jainFamilies);
  if (jainFamilies === null) {
    fieldErrors.jainFamilies = "Enter a valid non-negative number of Jain families.";
    missingItems.push(`${prefix}: Families`);
  }

  const male = parseNonNegativeInt(form.maleAttendees);
  if (male === null) {
    fieldErrors.maleAttendees = "Enter a valid non-negative Male count.";
    missingItems.push(`${prefix}: Male`);
  }

  const female = parseNonNegativeInt(form.femaleAttendees);
  if (female === null) {
    fieldErrors.femaleAttendees = "Enter a valid non-negative Female count.";
    missingItems.push(`${prefix}: Female`);
  }

  const youth = parseNonNegativeInt(form.youthAttendees);
  if (youth === null) {
    fieldErrors.youthAttendees = "Enter a valid non-negative Youth count.";
    missingItems.push(`${prefix}: Youth`);
  }

  const photoCount = (photo1 ? 1 : 0) + (photo2 ? 1 : 0);
  if (!photo1 && !photo2) {
    fieldErrors.photos = "Upload both Photo 1 and Photo 2 (0/2).";
    missingItems.push(`${prefix}: 2 Photos`);
  } else if (!photo1) {
    fieldErrors.photos = "Photo 1 (Main Event) is required (1/2).";
    missingItems.push(`${prefix}: Photo 1`);
  } else if (!photo2) {
    fieldErrors.photos = "Photo 2 (Secondary Event) is required (1/2).";
    missingItems.push(`${prefix}: Photo 2`);
  }

  const totalAttendees = (male ?? 0) + (female ?? 0) + (youth ?? 0);
  const isValid =
    Object.keys(fieldErrors).length === 0 &&
    jainFamilies !== null &&
    male !== null &&
    female !== null &&
    youth !== null &&
    photo1 !== null &&
    photo2 !== null;

  const parsed: ParsedLocationReport | null = isValid
    ? {
        state: form.state.trim(),
        locationName: form.locationName.trim(),
        locationNumber: form.locationNumber.trim(),
        pravaktaName: form.pravaktaName.trim(),
        jainFamilies: jainFamilies!,
        maleAttendees: male!,
        femaleAttendees: female!,
        youthAttendees: youth!,
        totalAttendees,
      }
    : null;

  return {
    isValid,
    fieldErrors,
    missingItems,
    parsed,
    totalAttendees,
    photoCount,
  };
}

export function validateDailyReport(
  date: string,
  locations: ThreeLocationForms,
  photos: ThreeLocationPhotos
): DailyReportValidationResult {
  const trimmedDate = date.trim();
  const dateError = trimmedDate ? undefined : "Visit date is required.";

  const loc0 = validateSingleLocation(0, locations[0], photos[0][0], photos[0][1]);
  const loc1 = validateSingleLocation(1, locations[1], photos[1][0], photos[1][1]);
  const loc2 = validateSingleLocation(2, locations[2], photos[2][0], photos[2][1]);
  const locationResults: [
    LocationValidationResult,
    LocationValidationResult,
    LocationValidationResult,
  ] = [loc0, loc1, loc2];

  const missingChecklist: string[] = [];
  if (dateError) missingChecklist.push("Program date");
  for (const res of locationResults) {
    missingChecklist.push(...res.missingItems);
  }

  const totalUploadedPhotos =
    loc0.photoCount + loc1.photoCount + loc2.photoCount;
  const readyLocationsCount = locationResults.filter((r) => r.isValid).length;

  const totalFamilies = locations.reduce((sum, loc) => {
    const val = parseNonNegativeInt(loc.jainFamilies);
    return sum + (val ?? 0);
  }, 0);

  const grandTotalAttendees =
    loc0.totalAttendees + loc1.totalAttendees + loc2.totalAttendees;

  const isValid =
    !dateError &&
    loc0.isValid &&
    loc1.isValid &&
    loc2.isValid &&
    loc0.parsed !== null &&
    loc1.parsed !== null &&
    loc2.parsed !== null;

  const parsed: ParsedDailyReport | null = isValid
    ? {
        date: trimmedDate,
        formattedDate: formatDateDdMmmYyyy(trimmedDate),
        filenameDate: formatDateForFilename(trimmedDate),
        locations: [loc0.parsed!, loc1.parsed!, loc2.parsed!],
        totalFamilies,
        totalMale:
          loc0.parsed!.maleAttendees +
          loc1.parsed!.maleAttendees +
          loc2.parsed!.maleAttendees,
        totalFemale:
          loc0.parsed!.femaleAttendees +
          loc1.parsed!.femaleAttendees +
          loc2.parsed!.femaleAttendees,
        totalYouth:
          loc0.parsed!.youthAttendees +
          loc1.parsed!.youthAttendees +
          loc2.parsed!.youthAttendees,
        grandTotalAttendees,
      }
    : null;

  return {
    isValid,
    dateError,
    locationResults,
    missingChecklist,
    totalUploadedPhotos,
    readyLocationsCount,
    totalFamilies,
    grandTotalAttendees,
    parsed,
  };
}

export function getExportBaseFilename(report: ParsedDailyReport): string {
  return buildCollageBaseFilename(
    report.locations.map((loc) => loc.locationName),
    report.date
  );
}

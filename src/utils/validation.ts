import type { ParsedTourReport, PhotoSlot, TourReportForm } from "@/types/report";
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

export function isSupportedImageFile(file: File): boolean {
  const mimeOk = file.type ? ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase()) : false;
  const extOk = ALLOWED_IMAGE_EXTENSIONS.test(file.name);
  return mimeOk || (file.type === "" && extOk) || (mimeOk && extOk);
}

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

export interface FormValidationResult {
  isValid: boolean;
  fieldErrors: Partial<Record<keyof TourReportForm | "photos", string>>;
  missingChecklist: string[];
  parsed: ParsedTourReport | null;
  totalAttendees: number;
}

function parseNonNegativeInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
  return parsed;
}

export function validateTourReport(
  form: TourReportForm,
  photo1: PhotoSlot | null,
  photo2: PhotoSlot | null
): FormValidationResult {
  const fieldErrors: Partial<Record<keyof TourReportForm | "photos", string>> = {};
  const missingChecklist: string[] = [];

  if (!form.date.trim()) {
    fieldErrors.date = "Date is required.";
    missingChecklist.push("Program date");
  }

  if (!form.state.trim()) {
    fieldErrors.state = "State is required.";
    missingChecklist.push("State");
  }

  if (!form.locationName.trim()) {
    fieldErrors.locationName = "Location name is required.";
    missingChecklist.push("Location name");
  }

  if (!form.locationNumber.trim()) {
    fieldErrors.locationNumber = "Location number is required.";
    missingChecklist.push("Location number");
  }

  if (!form.pravaktaName.trim()) {
    fieldErrors.pravaktaName = "Pravakta name is required.";
    missingChecklist.push("Pravakta name");
  }

  const jainFamilies = parseNonNegativeInt(form.jainFamilies);
  if (jainFamilies === null) {
    fieldErrors.jainFamilies = "Enter a valid non-negative number of Jain families.";
    missingChecklist.push("Number of Jain families");
  }

  const male = parseNonNegativeInt(form.maleAttendees);
  if (male === null) {
    fieldErrors.maleAttendees = "Enter a valid non-negative number for Male attendees.";
    missingChecklist.push("Male attendees");
  }

  const female = parseNonNegativeInt(form.femaleAttendees);
  if (female === null) {
    fieldErrors.femaleAttendees = "Enter a valid non-negative number for Female attendees.";
    missingChecklist.push("Female attendees");
  }

  const youth = parseNonNegativeInt(form.youthAttendees);
  if (youth === null) {
    fieldErrors.youthAttendees = "Enter a valid non-negative number for Youth attendees.";
    missingChecklist.push("Youth attendees");
  }

  const totalAttendees = (male ?? 0) + (female ?? 0) + (youth ?? 0);

  if (!photo1 && !photo2) {
    fieldErrors.photos = "Both Photo 1 and Photo 2 are required (0/2 uploaded).";
    missingChecklist.push("Photo 1 & Photo 2 (2/2 required)");
  } else if (!photo1) {
    fieldErrors.photos = "Photo 1 (Main Event Photograph) is required (1/2 uploaded).";
    missingChecklist.push("Photo 1 (Main Event)");
  } else if (!photo2) {
    fieldErrors.photos = "Photo 2 (Secondary Event Photograph) is required (1/2 uploaded).";
    missingChecklist.push("Photo 2 (Secondary Event)");
  }

  const isValid =
    Object.keys(fieldErrors).length === 0 &&
    jainFamilies !== null &&
    male !== null &&
    female !== null &&
    youth !== null &&
    photo1 !== null &&
    photo2 !== null;

  const parsed: ParsedTourReport | null = isValid
    ? {
        date: form.date.trim(),
        formattedDate: formatDateDdMmmYyyy(form.date.trim()),
        filenameDate: formatDateForFilename(form.date.trim()),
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
    missingChecklist,
    parsed,
    totalAttendees,
  };
}

export function getExportBaseFilename(report: ParsedTourReport): string {
  return buildCollageBaseFilename(report.locationName, report.state, report.date);
}

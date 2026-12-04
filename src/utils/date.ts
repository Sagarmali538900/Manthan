const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Returns today's date in local YYYY-MM-DD format for HTML date inputs.
 */
export function getTodayLocalIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Formats a YYYY-MM-DD date string into "DD MMM YYYY" (e.g., "04 Dec 2026").
 */
export function formatDateDdMmmYyyy(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;

  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(monthIndex) ||
    !Number.isInteger(day) ||
    monthIndex < 0 ||
    monthIndex > 11 ||
    day < 1 ||
    day > 31
  ) {
    return isoDate;
  }

  return `${String(day).padStart(2, "0")} ${MONTH_SHORT[monthIndex]} ${year}`;
}

/**
 * Formats a YYYY-MM-DD date string into "DD-MMM-YYYY" for download filenames.
 */
export function formatDateForFilename(isoDate: string): string {
  return formatDateDdMmmYyyy(isoDate).replace(/\s+/g, "-");
}

/**
 * Sanitizes text segments for safe cross-platform filenames while preserving readability.
 */
export function sanitizeFilenameSegment(value: string): string {
  return value
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Builds the canonical export base filename for a 3-location collage,
 * e.g. MANTHAN_Dhamtari_Kanker_Narayanpur_04-Dec-2026.
 */
export function buildCollageBaseFilename(
  locationNames: readonly string[],
  isoDate: string
): string {
  const safeLocations = locationNames
    .map((name, idx) => sanitizeFilenameSegment(name).slice(0, 24) || `Loc${idx + 1}`)
    .join("_");
  const safeDate = formatDateForFilename(isoDate) || "Date";
  return `MANTHAN_${safeLocations}_${safeDate}`;
}

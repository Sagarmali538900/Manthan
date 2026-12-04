export interface PhotoSlot {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

export interface TourReportForm {
  date: string; // YYYY-MM-DD local date string
  state: string;
  locationName: string;
  locationNumber: string;
  pravaktaName: string;
  jainFamilies: string; // Numeric string in input for clean typing/clearing
  maleAttendees: string;
  femaleAttendees: string;
  youthAttendees: string;
}

export interface ParsedTourReport {
  date: string;
  formattedDate: string; // DD MMM YYYY
  filenameDate: string; // DD-MMM-YYYY
  state: string;
  locationName: string;
  locationNumber: string;
  pravaktaName: string;
  jainFamilies: number;
  maleAttendees: number;
  femaleAttendees: number;
  youthAttendees: number;
  totalAttendees: number;
}

export interface GeneratedCollage {
  previewUrl: string;
  pngBlob: Blob;
  jpgBlob: Blob;
  width: number;
  height: number;
  baseFilename: string;
}

export type ActiveSection = "create" | "preview";

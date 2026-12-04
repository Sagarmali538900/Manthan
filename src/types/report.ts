export interface PhotoSlot {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

export interface LocationReportForm {
  state: string;
  locationName: string;
  locationNumber: string;
  pravaktaName: string;
  jainFamilies: string;
  maleAttendees: string;
  femaleAttendees: string;
  youthAttendees: string;
}

export type ThreeLocationForms = [
  LocationReportForm,
  LocationReportForm,
  LocationReportForm,
];

export type ThreeLocationPhotos = [
  [PhotoSlot | null, PhotoSlot | null],
  [PhotoSlot | null, PhotoSlot | null],
  [PhotoSlot | null, PhotoSlot | null],
];

export interface ParsedLocationReport {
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

export interface ParsedDailyReport {
  date: string;
  formattedDate: string; // DD MMM YYYY
  filenameDate: string; // DD-MMM-YYYY
  locations: [
    ParsedLocationReport,
    ParsedLocationReport,
    ParsedLocationReport,
  ];
  totalFamilies: number;
  totalMale: number;
  totalFemale: number;
  totalYouth: number;
  grandTotalAttendees: number;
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

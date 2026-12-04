"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Eye, FileEdit, ShieldCheck } from "lucide-react";
import { SAMPLE_THREE_LOCATIONS } from "@/constants/indianStates";
import type {
  ActiveSection,
  GeneratedCollage,
  LocationReportForm,
  ParsedDailyReport,
  PhotoSlot,
  ThreeLocationForms,
  ThreeLocationPhotos,
} from "@/types/report";
import {
  generateCollageImages,
  triggerBlobDownload,
} from "@/utils/canvasCollage";
import { getTodayLocalIsoDate } from "@/utils/date";
import { validateDailyReport } from "@/utils/validation";
import { CollagePreviewSection } from "@/components/CollagePreviewSection";
import { CreateReportSection } from "@/components/CreateReportSection";

const emptySubscribe = () => () => {};
const getServerEmptyDate = () => "";

function createEmptyLocationForm(locationNumber: string): LocationReportForm {
  return {
    state: "",
    locationName: "",
    locationNumber,
    pravaktaName: "",
    jainFamilies: "",
    maleAttendees: "",
    femaleAttendees: "",
    youthAttendees: "",
  };
}

function createInitialLocations(): ThreeLocationForms {
  return [
    createEmptyLocationForm("Location 1"),
    createEmptyLocationForm("Location 2"),
    createEmptyLocationForm("Location 3"),
  ];
}

function createEmptyPhotos(): ThreeLocationPhotos {
  return [
    [null, null],
    [null, null],
    [null, null],
  ];
}

function readImageDimensions(
  previewUrl: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
      });
    };
    img.onerror = () => {
      reject(new Error("Could not decode the selected image file."));
    };
    img.src = previewUrl;
  });
}

async function createPhotoSlotFromFile(file: File): Promise<PhotoSlot> {
  const previewUrl = URL.createObjectURL(file);
  try {
    const { width, height } = await readImageDimensions(previewUrl);
    return { file, previewUrl, width, height };
  } catch (err) {
    URL.revokeObjectURL(previewUrl);
    throw err;
  }
}

export function ManthanApp() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("create");
  const [resetKey, setResetKey] = useState(0);
  const [dateOverride, setDateOverride] = useState<string | null>(null);
  const clientTodayDate = useSyncExternalStore(
    emptySubscribe,
    getTodayLocalIsoDate,
    getServerEmptyDate
  );
  const date = dateOverride ?? clientTodayDate;

  const [locations, setLocations] = useState<ThreeLocationForms>(() =>
    createInitialLocations()
  );
  const [photos, setPhotos] = useState<ThreeLocationPhotos>(() =>
    createEmptyPhotos()
  );
  const [collage, setCollage] = useState<GeneratedCollage | null>(null);
  const [generatedReport, setGeneratedReport] =
    useState<ParsedDailyReport | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const generationSeqRef = useRef(0);

  // Track active object URLs for guaranteed unmount cleanup
  const activeUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls: string[] = [];
    for (const pair of photos) {
      if (pair[0]) urls.push(pair[0].previewUrl);
      if (pair[1]) urls.push(pair[1].previewUrl);
    }
    if (collage) urls.push(collage.previewUrl);
    activeUrlsRef.current = urls;
  }, [photos, collage]);

  useEffect(() => {
    return () => {
      for (const url of activeUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const validation = useMemo(
    () => validateDailyReport(date, locations, photos),
    [date, locations, photos]
  );

  const handleDateChange = useCallback((nextDate: string) => {
    setDateOverride(nextDate);
    setGenerationError(null);
  }, []);

  const handleLocationFieldChange = useCallback(
    <K extends keyof LocationReportForm>(
      index: 0 | 1 | 2,
      field: K,
      value: LocationReportForm[K]
    ) => {
      setLocations((prev) => {
        const next: ThreeLocationForms = [{ ...prev[0] }, { ...prev[1] }, { ...prev[2] }];
        next[index][field] = value;
        return next;
      });
      setGenerationError(null);
    },
    []
  );

  const handleSelectPhoto = useCallback(
    async (locIndex: 0 | 1 | 2, photoIndex: 0 | 1, file: File) => {
      const nextSlot = await createPhotoSlotFromFile(file);
      setPhotos((prev) => {
        const oldSlot = prev[locIndex][photoIndex];
        if (oldSlot) URL.revokeObjectURL(oldSlot.previewUrl);
        const next: ThreeLocationPhotos = [
          [prev[0][0], prev[0][1]],
          [prev[1][0], prev[1][1]],
          [prev[2][0], prev[2][1]],
        ];
        next[locIndex][photoIndex] = nextSlot;
        return next;
      });
      setGenerationError(null);
    },
    []
  );

  const handleRemovePhoto = useCallback(
    (locIndex: 0 | 1 | 2, photoIndex: 0 | 1) => {
      setPhotos((prev) => {
        const oldSlot = prev[locIndex][photoIndex];
        if (oldSlot) URL.revokeObjectURL(oldSlot.previewUrl);
        const next: ThreeLocationPhotos = [
          [prev[0][0], prev[0][1]],
          [prev[1][0], prev[1][1]],
          [prev[2][0], prev[2][1]],
        ];
        next[locIndex][photoIndex] = null;
        return next;
      });
    },
    []
  );

  const runCollageGeneration = useCallback(async () => {
    if (!validation.isValid || !validation.parsed) {
      return;
    }

    const requestId = ++generationSeqRef.current;
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const nextCollage = await generateCollageImages(
        validation.parsed,
        photos
      );
      if (requestId !== generationSeqRef.current) {
        URL.revokeObjectURL(nextCollage.previewUrl);
        return;
      }
      setCollage((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return nextCollage;
      });
      setGeneratedReport(validation.parsed);
      setActiveSection("preview");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (requestId !== generationSeqRef.current) return;
      setGenerationError(
        err instanceof Error
          ? err.message
          : "Unable to generate collage. Please check all 6 photographs and try again."
      );
    } finally {
      if (requestId === generationSeqRef.current) {
        setIsGenerating(false);
      }
    }
  }, [validation, photos]);

  const handleClearForm = useCallback(() => {
    generationSeqRef.current += 1;
    setIsGenerating(false);
    setPhotos((prev) => {
      for (const pair of prev) {
        if (pair[0]) URL.revokeObjectURL(pair[0].previewUrl);
        if (pair[1]) URL.revokeObjectURL(pair[1].previewUrl);
      }
      return createEmptyPhotos();
    });
    setCollage((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setGeneratedReport(null);
    setGenerationError(null);
    setDateOverride(null);
    setLocations(createInitialLocations());
    setResetKey((k) => k + 1);
    setActiveSection("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLoadSample = useCallback(() => {
    setLocations([
      { ...SAMPLE_THREE_LOCATIONS[0] },
      { ...SAMPLE_THREE_LOCATIONS[1] },
      { ...SAMPLE_THREE_LOCATIONS[2] },
    ]);
    setGenerationError(null);
  }, []);

  const handleDownloadPng = useCallback(() => {
    if (!collage) return;
    triggerBlobDownload(collage.pngBlob, `${collage.baseFilename}.png`);
  }, [collage]);

  const handleDownloadJpg = useCallback(() => {
    if (!collage) return;
    triggerBlobDownload(collage.jpgBlob, `${collage.baseFilename}.jpg`);
  }, [collage]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F3] text-[#252525]">
      {/* Branded Top Header */}
      <header className="border-b-4 border-[#C9A45C] bg-[#711B2B] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-12 items-center justify-center rounded-xl border border-[#C9A45C] bg-white px-2.5 py-1 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logos/bjs-logo.png"
                  alt="Bharatiya Jain Sanghatana (BJS) Logo"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div className="flex h-12 items-center justify-center rounded-xl border border-[#C9A45C] bg-white px-2 py-1 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logos/manthan-logo.png"
                  alt="BJS Manthan Samajik Samvad Logo"
                  className="h-10 w-auto object-contain"
                />
              </div>
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#E6CA8E] uppercase">
                Bharatiya Jain Sanghatana (BJS)
              </p>
              <h1 className="font-serif text-lg font-bold tracking-tight text-white sm:text-xl">
                MANTHAN – Pravakta Tour Collage Generator
              </h1>
            </div>
          </div>

          {/* Two Main Sections Switcher */}
          <nav
            aria-label="Main Sections"
            className="inline-flex w-full rounded-xl bg-[#591320] p-1 sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setActiveSection("create")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:flex-initial sm:text-sm ${
                activeSection === "create"
                  ? "bg-white text-[#711B2B] shadow-xs"
                  : "text-white/85 hover:text-white"
              }`}
            >
              <FileEdit className="h-4 w-4" />
              Create Report
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("preview")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:flex-initial sm:text-sm ${
                activeSection === "preview"
                  ? "bg-white text-[#711B2B] shadow-xs"
                  : "text-white/85 hover:text-white"
              }`}
            >
              <Eye className="h-4 w-4" />
              Collage Preview
              {collage && (
                <span className="h-2 w-2 rounded-full bg-[#C9A45C]" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeSection === "create" ? (
          <CreateReportSection
            resetKey={resetKey}
            date={date}
            locations={locations}
            photos={photos}
            validation={validation}
            isGenerating={isGenerating}
            generationError={generationError}
            onDateChange={handleDateChange}
            onLocationFieldChange={handleLocationFieldChange}
            onSelectPhoto={handleSelectPhoto}
            onRemovePhoto={handleRemovePhoto}
            onGenerate={() => void runCollageGeneration()}
            onClearForm={handleClearForm}
            onLoadSample={handleLoadSample}
          />
        ) : (
          <CollagePreviewSection
            collage={collage}
            report={generatedReport}
            isGenerating={isGenerating}
            onRegenerate={() => void runCollageGeneration()}
            onEditDetails={() => setActiveSection("create")}
            onDownloadPng={handleDownloadPng}
            onDownloadJpg={handleDownloadJpg}
            onClearForm={handleClearForm}
          />
        )}
      </main>

      {/* Privacy & Session Footer */}
      <footer className="border-t border-[#E2D8CC] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-[#6E625D] sm:flex-row sm:px-6 sm:text-left">
          <p className="font-medium text-[#252525]">
            Bharatiya Jain Sanghatana (BJS) • MANTHAN Program
          </p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#711B2B]" />
            <span>
              100% Browser-Based • No Storage, No Uploads, Clears on Refresh
            </span>
          </p>
        </div>
      </footer>
    </div>
  );
}

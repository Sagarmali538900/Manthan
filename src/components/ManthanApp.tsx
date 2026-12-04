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
import { SAMPLE_TOUR_DATA } from "@/constants/indianStates";
import type {
  ActiveSection,
  GeneratedCollage,
  ParsedTourReport,
  PhotoSlot,
  TourReportForm,
} from "@/types/report";
import {
  generateCollageImages,
  triggerBlobDownload,
} from "@/utils/canvasCollage";
import { getTodayLocalIsoDate } from "@/utils/date";
import { validateTourReport } from "@/utils/validation";
import { BjsEmblem } from "@/components/BjsEmblem";
import { CollagePreviewSection } from "@/components/CollagePreviewSection";
import { CreateReportSection } from "@/components/CreateReportSection";

type FormDraft = Omit<TourReportForm, "date"> & { date: string | null };

const emptySubscribe = () => () => {};
const getServerEmptyDate = () => "";

function createInitialFormState(): FormDraft {
  return {
    date: null,
    state: "",
    locationName: "",
    locationNumber: "",
    pravaktaName: "",
    jainFamilies: "",
    maleAttendees: "",
    femaleAttendees: "",
    youthAttendees: "",
  };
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
  const [formDraft, setFormDraft] = useState<FormDraft>(() =>
    createInitialFormState()
  );
  const clientTodayDate = useSyncExternalStore(
    emptySubscribe,
    getTodayLocalIsoDate,
    getServerEmptyDate
  );
  const form: TourReportForm = useMemo(
    () => ({
      ...formDraft,
      date: formDraft.date ?? clientTodayDate,
    }),
    [formDraft, clientTodayDate]
  );
  const [photo1, setPhoto1] = useState<PhotoSlot | null>(null);
  const [photo2, setPhoto2] = useState<PhotoSlot | null>(null);
  const [collage, setCollage] = useState<GeneratedCollage | null>(null);
  const [generatedReport, setGeneratedReport] = useState<ParsedTourReport | null>(
    null
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const generationSeqRef = useRef(0);

  // Keep refs to active object URLs so unmount cleanup always revokes the latest URLs
  const urlsRef = useRef<{
    p1: string | null;
    p2: string | null;
    collage: string | null;
  }>({ p1: null, p2: null, collage: null });

  useEffect(() => {
    urlsRef.current = {
      p1: photo1?.previewUrl ?? null,
      p2: photo2?.previewUrl ?? null,
      collage: collage?.previewUrl ?? null,
    };
  }, [photo1, photo2, collage]);

  useEffect(() => {
    return () => {
      if (urlsRef.current.p1) URL.revokeObjectURL(urlsRef.current.p1);
      if (urlsRef.current.p2) URL.revokeObjectURL(urlsRef.current.p2);
      if (urlsRef.current.collage) URL.revokeObjectURL(urlsRef.current.collage);
    };
  }, []);

  const validation = useMemo(
    () => validateTourReport(form, photo1, photo2),
    [form, photo1, photo2]
  );

  const handleFieldChange = useCallback(
    <K extends keyof TourReportForm>(field: K, value: TourReportForm[K]) => {
      setFormDraft((prev) => ({ ...prev, [field]: value }));
      setGenerationError(null);
    },
    []
  );

  const handleSelectPhoto1 = useCallback(async (file: File) => {
    const nextSlot = await createPhotoSlotFromFile(file);
    setPhoto1((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return nextSlot;
    });
    setGenerationError(null);
  }, []);

  const handleSelectPhoto2 = useCallback(async (file: File) => {
    const nextSlot = await createPhotoSlotFromFile(file);
    setPhoto2((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return nextSlot;
    });
    setGenerationError(null);
  }, []);

  const handleRemovePhoto1 = useCallback(() => {
    setPhoto1((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }, []);

  const handleRemovePhoto2 = useCallback(() => {
    setPhoto2((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }, []);

  const runCollageGeneration = useCallback(async () => {
    if (!validation.isValid || !validation.parsed || !photo1 || !photo2) {
      return;
    }

    const requestId = ++generationSeqRef.current;
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const nextCollage = await generateCollageImages(
        validation.parsed,
        photo1,
        photo2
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
          : "Unable to generate collage. Please check your photographs and try again."
      );
    } finally {
      if (requestId === generationSeqRef.current) {
        setIsGenerating(false);
      }
    }
  }, [validation, photo1, photo2]);

  const handleClearForm = useCallback(() => {
    generationSeqRef.current += 1;
    setIsGenerating(false);
    setPhoto1((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setPhoto2((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setCollage((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setGeneratedReport(null);
    setGenerationError(null);
    setFormDraft(createInitialFormState());
    setActiveSection("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLoadSample = useCallback(() => {
    setFormDraft((prev) => ({
      ...SAMPLE_TOUR_DATA,
      date: prev.date,
    }));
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
          <div className="flex items-center gap-3.5">
            <BjsEmblem className="h-12 w-12 shrink-0 sm:h-13 sm:w-13" />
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
            form={form}
            photo1={photo1}
            photo2={photo2}
            validation={validation}
            isGenerating={isGenerating}
            generationError={generationError}
            onFieldChange={handleFieldChange}
            onSelectPhoto1={handleSelectPhoto1}
            onSelectPhoto2={handleSelectPhoto2}
            onRemovePhoto1={handleRemovePhoto1}
            onRemovePhoto2={handleRemovePhoto2}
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

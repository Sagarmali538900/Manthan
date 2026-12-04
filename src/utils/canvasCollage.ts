import type { GeneratedCollage, ParsedTourReport, PhotoSlot } from "@/types/report";
import { getExportBaseFilename } from "@/utils/validation";

export const COLLAGE_WIDTH = 1920;
export const COLLAGE_HEIGHT = 1080;

const COLORS = {
  maroon: "#711B2B",
  maroonDark: "#591320",
  maroonLight: "#872336",
  maroonTint: "#F7EEF0",
  gold: "#C9A45C",
  goldLight: "#E6CA8E",
  goldBorder: "#D8C294",
  background: "#F7F5F3",
  white: "#FFFFFF",
  darkText: "#252525",
  mutedText: "#6E625D",
  cardBorder: "#E2D8CC",
  hairline: "#EFE9E1",
};

const SANS_FONT =
  'var(--font-sans), "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
const SERIF_FONT =
  'var(--font-serif), "Playfair Display", Georgia, serif';

function getResolvedFontFamilies(): { sans: string; serif: string } {
  if (typeof window === "undefined") {
    return {
      sans: '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif',
      serif: '"Playfair Display", Georgia, serif',
    };
  }
  const styles = getComputedStyle(document.documentElement);
  const sansVar = styles.getPropertyValue("--font-sans-family").trim();
  const serifVar = styles.getPropertyValue("--font-serif-family").trim();
  return {
    sans: sansVar || '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif',
    serif: serifVar || '"Playfair Display", Georgia, serif',
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      try {
        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch {
        // If decode fails on already loaded image, proceed with onload dimensions.
      }
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error("Failed to decode one of the uploaded photographs."));
    };
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawBjsEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  serifFont: string,
  sansFont: string
) {
  ctx.save();

  // Outer gold ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.maroonDark;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  // Inner delicate gold ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 6, 0, Math.PI * 2);
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = COLORS.goldLight;
  ctx.stroke();

  // Minimal lotus / heritage crown arc at top
  ctx.fillStyle = COLORS.goldLight;
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius + 11);
  ctx.quadraticCurveTo(cx + 8, cy - radius + 20, cx, cy - radius + 25);
  ctx.quadraticCurveTo(cx - 8, cy - radius + 20, cx, cy - radius + 11);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - 13, cy - radius + 16);
  ctx.quadraticCurveTo(cx - 4, cy - radius + 19, cx - 3, cy - radius + 25);
  ctx.quadraticCurveTo(cx - 11, cy - radius + 24, cx - 13, cy - radius + 16);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 13, cy - radius + 16);
  ctx.quadraticCurveTo(cx + 4, cy - radius + 19, cx + 3, cy - radius + 25);
  ctx.quadraticCurveTo(cx + 11, cy - radius + 24, cx + 13, cy - radius + 16);
  ctx.fill();

  // BJS monogram
  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${Math.round(radius * 0.56)}px ${serifFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BJS", cx, cy + 5);

  // Tiny EST / MANTHAN dot accent
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 ${Math.round(radius * 0.19)}px ${sansFont}`;
  ctx.fillText("EST. 1985", cx, cy + radius - 14);

  ctx.restore();
}

function drawPinIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 7.5, Math.PI, 0, false);
  ctx.bezierCurveTo(cx + 7.5, cy + 3, cx, cy + 10, cx, cy + 10);
  ctx.bezierCurveTo(cx, cy + 10, cx - 7.5, cy + 3, cx - 7.5, cy - 3);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy - 3, 2.7, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.restore();
}

function drawMapFlagIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Compass / State globe-pin
  ctx.beginPath();
  ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 8.5, cy);
  ctx.lineTo(cx + 8.5, cy);
  ctx.moveTo(cx, cy - 8.5);
  ctx.lineTo(cx, cy + 8.5);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawMicIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Mic capsule
  drawRoundedRectPath(ctx, cx - 4, cy - 10, 8, 12, 4);
  ctx.stroke();

  // Stand arc
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 7.5, 0.15 * Math.PI, 0.85 * Math.PI, false);
  ctx.stroke();

  // Stem + base
  ctx.beginPath();
  ctx.moveTo(cx, cy + 5.5);
  ctx.lineTo(cx, cy + 10);
  ctx.moveTo(cx - 4.5, cy + 10);
  ctx.lineTo(cx + 4.5, cy + 10);
  ctx.stroke();
  ctx.restore();
}

function drawFamiliesIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // House outline
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 1);
  ctx.lineTo(cx, cy - 9.5);
  ctx.lineTo(cx + 9, cy - 1);
  ctx.moveTo(cx - 6.5, cy + 1);
  ctx.lineTo(cx - 6.5, cy + 9);
  ctx.lineTo(cx + 6.5, cy + 9);
  ctx.lineTo(cx + 6.5, cy + 1);
  ctx.stroke();

  // Door
  ctx.strokeStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(cx - 2, cy + 9);
  ctx.lineTo(cx - 2, cy + 3);
  ctx.lineTo(cx + 2, cy + 3);
  ctx.lineTo(cx + 2, cy + 9);
  ctx.stroke();
  ctx.restore();
}

function fitSingleLineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
  minSize: number,
  weight: string,
  fontFamily: string
): { fontSize: number; text: string } {
  let size = baseSize;
  while (size >= minSize) {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return { fontSize: size, text };
    }
    size -= 1;
  }

  ctx.font = `${weight} ${minSize}px ${fontFamily}`;
  let truncated = text;
  while (truncated.length > 3 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return {
    fontSize: minSize,
    text: truncated === text ? text : `${truncated.trimEnd()}…`,
  };
}

/**
 * Draws an image using object-fit: cover semantics inside a rounded viewport.
 * Uses a slight upper-third bias (0.35) when cropping taller photos so faces remain visible.
 */
function drawCoverImageRounded(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (imgW <= 0 || imgH <= 0) return;

  const targetRatio = w / h;
  const imgRatio = imgW / imgH;

  let sx = 0;
  let sy = 0;
  let sw = imgW;
  let sh = imgH;

  if (imgRatio > targetRatio) {
    // Source is wider than target box: crop left/right symmetrically
    sw = imgH * targetRatio;
    sx = (imgW - sw) / 2;
  } else if (imgRatio < targetRatio) {
    // Source is taller than target box: bias slightly toward upper third to preserve faces
    sh = imgW / targetRatio;
    sy = (imgH - sh) * 0.35;
  }

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);

  // Subtle inner frame stroke for crisp separation
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(113, 27, 43, 0.14)";
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/png" | "image/jpeg",
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to encode collage as ${type}.`));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

export async function generateCollageImages(
  report: ParsedTourReport,
  photo1: PhotoSlot,
  photo2: PhotoSlot
): Promise<GeneratedCollage> {
  // Wait for bundled web fonts and both uploaded photos before drawing
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [img1, img2] = await Promise.all([
    loadImageElement(photo1.previewUrl),
    loadImageElement(photo2.previewUrl),
  ]);

  const { sans, serif } = getResolvedFontFamilies();
  const sansFamily = sans || SANS_FONT;
  const serifFamily = serif || SERIF_FONT;

  const canvas = document.createElement("canvas");
  canvas.width = COLLAGE_WIDTH;
  canvas.height = COLLAGE_HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("HTML5 Canvas 2D context is not available in this browser.");
  }

  // 0. Base Canvas Background
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, COLLAGE_WIDTH, COLLAGE_HEIGHT);

  // ---------------------------------------------------------------------------
  // SECTION 1 – HEADER (y: 0..154)
  // ---------------------------------------------------------------------------
  const headerGrad = ctx.createLinearGradient(0, 0, 0, 148);
  headerGrad.addColorStop(0, "#7C1E30");
  headerGrad.addColorStop(1, "#621423");
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, COLLAGE_WIDTH, 148);

  // Subtle decorative gold rule at bottom of header
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 148, COLLAGE_WIDTH, 6);
  ctx.fillStyle = COLORS.goldLight;
  ctx.fillRect(0, 148, COLLAGE_WIDTH, 1.5);

  // BJS Emblem
  drawBjsEmblem(ctx, 102, 74, 44, serifFamily, sansFamily);

  // Main Header Title
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.white;
  ctx.font = `700 45px ${serifFamily}`;
  ctx.fillText("MANTHAN PROGRAM UPDATE", 170, 72);

  // Subtitle
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `600 17px ${sansFamily}`;
  ctx.fillText("BHARATIYA JAIN SANGHATANA (BJS)   •   PRAVAKTA FIELD VISIT REPORT", 172, 108);

  // Date Plaque on Right
  const dateBoxX = 1572;
  const dateBoxY = 31;
  const dateBoxW = 292;
  const dateBoxH = 86;

  ctx.save();
  drawRoundedRectPath(ctx, dateBoxX, dateBoxY, dateBoxW, dateBoxH, 12);
  ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 13px ${sansFamily}`;
  ctx.fillText("VISIT DATE", dateBoxX + dateBoxW / 2, dateBoxY + 28);

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 30px ${sansFamily}`;
  ctx.fillText(report.formattedDate, dateBoxX + dateBoxW / 2, dateBoxY + 66);
  ctx.restore();

  // ---------------------------------------------------------------------------
  // SECTION 2 & 3 – LOCATION INFO & ATTENDEE STATISTICS (y: 178..364)
  // ---------------------------------------------------------------------------
  const marginX = 56;
  const bandY = 178;
  const bandH = 186;

  // SECTION 2 – Location Information Card (Left: 1054px)
  const infoX = marginX;
  const infoW = 1054;

  ctx.save();
  ctx.shadowColor = "rgba(37, 37, 37, 0.07)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  drawRoundedRectPath(ctx, infoX, bandY, infoW, bandH, 16);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.restore();

  // Card border + Maroon left accent strip
  ctx.save();
  drawRoundedRectPath(ctx, infoX, bandY, infoW, bandH, 16);
  ctx.clip();
  ctx.fillStyle = COLORS.maroon;
  ctx.fillRect(infoX, bandY, 8, bandH);
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, infoX, bandY, infoW, bandH, 16);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.cardBorder;
  ctx.stroke();
  ctx.restore();

  // Internal 2x2 grid hairlines
  const gridMidX = infoX + 528;
  const gridMidY = bandY + bandH / 2;
  ctx.strokeStyle = COLORS.hairline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gridMidX, bandY + 20);
  ctx.lineTo(gridMidX, bandY + bandH - 20);
  ctx.moveTo(infoX + 32, gridMidY);
  ctx.lineTo(infoX + infoW - 24, gridMidY);
  ctx.stroke();

  const infoItems: Array<{
    x: number;
    y: number;
    maxTextW: number;
    label: string;
    value: string;
    drawIcon: (c: CanvasRenderingContext2D, ix: number, iy: number) => void;
  }> = [
    {
      x: infoX + 34,
      y: bandY + 18,
      maxTextW: 416,
      label: "Location:",
      value: report.locationName,
      drawIcon: drawPinIcon,
    },
    {
      x: gridMidX + 26,
      y: bandY + 18,
      maxTextW: 418,
      label: `${report.state}:`,
      value: report.locationNumber,
      drawIcon: drawMapFlagIcon,
    },
    {
      x: infoX + 34,
      y: gridMidY + 14,
      maxTextW: 416,
      label: "Pravakta:",
      value: report.pravaktaName,
      drawIcon: drawMicIcon,
    },
    {
      x: gridMidX + 26,
      y: gridMidY + 14,
      maxTextW: 418,
      label: "No. of Jain Families:",
      value: report.jainFamilies.toLocaleString("en-IN"),
      drawIcon: drawFamiliesIcon,
    },
  ];

  for (const item of infoItems) {
    const badgeCx = item.x + 22;
    const badgeCy = item.y + 30;

    ctx.save();
    ctx.beginPath();
    ctx.arc(badgeCx, badgeCy, 20, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.maroonTint;
    ctx.fill();
    item.drawIcon(ctx, badgeCx, badgeCy);

    const textX = item.x + 54;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    const fittedLabel = fitSingleLineText(
      ctx,
      item.label,
      item.maxTextW,
      15,
      12,
      "600",
      sansFamily
    );
    ctx.fillStyle = COLORS.mutedText;
    ctx.font = `600 ${fittedLabel.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedLabel.text, textX, item.y + 22);

    const fittedValue = fitSingleLineText(
      ctx,
      item.value,
      item.maxTextW,
      25,
      16,
      "700",
      sansFamily
    );
    ctx.fillStyle = COLORS.darkText;
    ctx.font = `700 ${fittedValue.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedValue.text, textX, item.y + 52);
    ctx.restore();
  }

  // SECTION 3 – Attendee Statistics Card (Right: 730px)
  const statsX = infoX + infoW + 24;
  const statsW = COLLAGE_WIDTH - marginX - statsX; // 730px

  ctx.save();
  ctx.shadowColor = "rgba(37, 37, 37, 0.07)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  drawRoundedRectPath(ctx, statsX, bandY, statsW, bandH, 16);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.restore();

  // Header strip inside Attendee card
  ctx.save();
  drawRoundedRectPath(ctx, statsX, bandY, statsW, bandH, 16);
  ctx.clip();
  ctx.fillStyle = COLORS.maroon;
  ctx.fillRect(statsX, bandY, statsW, 44);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(statsX, bandY + 44, statsW, 2);
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, statsX, bandY, statsW, bandH, 16);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.goldBorder;
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 16px ${sansFamily}`;
  ctx.fillText("NO. OF ATTENDEES", statsX + 24, bandY + 22);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.font = `600 13px ${sansFamily}`;
  ctx.fillText("PARTICIPATION SUMMARY", statsX + statsW - 24, bandY + 22);

  // 3 demographic columns + 1 prominent Total box
  const metricTopY = bandY + 46;
  const metricH = bandH - 46; // 140px
  const demoCols = [
    { label: "Male", value: report.maleAttendees.toLocaleString("en-IN") },
    { label: "Female", value: report.femaleAttendees.toLocaleString("en-IN") },
    { label: "Youth", value: report.youthAttendees.toLocaleString("en-IN") },
  ];

  const colW = 162;
  demoCols.forEach((col, idx) => {
    const cx = statsX + idx * colW + colW / 2;

    if (idx > 0) {
      ctx.strokeStyle = COLORS.hairline;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(statsX + idx * colW, metricTopY + 22);
      ctx.lineTo(statsX + idx * colW, bandY + bandH - 22);
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = COLORS.mutedText;
    ctx.font = `600 16px ${sansFamily}`;
    ctx.fillText(col.label, cx, metricTopY + 44);

    const fittedNum = fitSingleLineText(
      ctx,
      col.value,
      colW - 22,
      44,
      24,
      "700",
      sansFamily
    );
    ctx.fillStyle = COLORS.darkText;
    ctx.font = `700 ${fittedNum.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedNum.text, cx, metricTopY + 100);
  });

  // Prominent TOTAL Box
  const totalBoxX = statsX + 3 * colW + 14;
  const totalBoxY = metricTopY + 16;
  const totalBoxW = statsX + statsW - 18 - totalBoxX; // ~212px
  const totalBoxH = metricH - 32; // 108px

  ctx.save();
  drawRoundedRectPath(ctx, totalBoxX, totalBoxY, totalBoxW, totalBoxH, 12);
  ctx.fillStyle = COLORS.maroon;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  const totalCenterX = totalBoxX + totalBoxW / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 15px ${sansFamily}`;
  ctx.fillText("TOTAL", totalCenterX, totalBoxY + 34);

  const totalStr = report.totalAttendees.toLocaleString("en-IN");
  const fittedTotal = fitSingleLineText(
    ctx,
    totalStr,
    totalBoxW - 24,
    50,
    26,
    "800",
    sansFamily
  );
  ctx.fillStyle = COLORS.white;
  ctx.font = `800 ${fittedTotal.fontSize}px ${sansFamily}`;
  ctx.fillText(fittedTotal.text, totalCenterX, totalBoxY + 86);
  ctx.restore();

  // ---------------------------------------------------------------------------
  // SECTION 4 – TWO PHOTOGRAPHS (y: 388..990)
  // ---------------------------------------------------------------------------
  const photoRowY = 388;
  const photoRowH = 602;
  const photoGap = 28;
  const frameW = (COLLAGE_WIDTH - marginX * 2 - photoGap) / 2; // 890px
  const matPad = 10;

  const frames = [
    { x: marginX, img: img1 },
    { x: marginX + frameW + photoGap, img: img2 },
  ];

  for (const frame of frames) {
    ctx.save();
    ctx.shadowColor = "rgba(37, 37, 37, 0.10)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    drawRoundedRectPath(ctx, frame.x, photoRowY, frameW, photoRowH, 18);
    ctx.fillStyle = COLORS.white;
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, frame.x, photoRowY, frameW, photoRowH, 18);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = COLORS.goldBorder;
    ctx.stroke();
    ctx.restore();

    drawCoverImageRounded(
      ctx,
      frame.img,
      frame.x + matPad,
      photoRowY + matPad,
      frameW - matPad * 2,
      photoRowH - matPad * 2,
      12
    );
  }

  // ---------------------------------------------------------------------------
  // SECTION 5 – FOOTER (y: 1012..1080)
  // ---------------------------------------------------------------------------
  const footerY = 1012;
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, footerY, COLLAGE_WIDTH, 3);

  ctx.fillStyle = COLORS.maroon;
  ctx.fillRect(0, footerY + 3, COLLAGE_WIDTH, COLLAGE_HEIGHT - (footerY + 3));

  const footerTextY = footerY + 37;
  ctx.textBaseline = "middle";

  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.white;
  ctx.font = `700 20px ${sansFamily}`;
  ctx.fillText("BHARATIYA JAIN SANGHATANA", marginX, footerTextY);

  // Subtle centered gold diamond ornament
  ctx.save();
  ctx.translate(COLLAGE_WIDTH / 2, footerTextY);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 20px ${sansFamily}`;
  ctx.fillText("MANTHAN PROGRAM", COLLAGE_WIDTH - marginX, footerTextY);

  // Encode exact 1920x1080 PNG and high-quality JPG blobs
  const [pngBlob, jpgBlob] = await Promise.all([
    canvasToBlob(canvas, "image/png"),
    canvasToBlob(canvas, "image/jpeg", 0.94),
  ]);

  const previewUrl = URL.createObjectURL(pngBlob);

  return {
    previewUrl,
    pngBlob,
    jpgBlob,
    width: COLLAGE_WIDTH,
    height: COLLAGE_HEIGHT,
    baseFilename: getExportBaseFilename(report),
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  // Delay revocation slightly so browser initiates download cleanly
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

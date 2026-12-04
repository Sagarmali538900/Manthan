import type {
  GeneratedCollage,
  ParsedDailyReport,
  ThreeLocationPhotos,
} from "@/types/report";
import { getExportBaseFilename } from "@/utils/validation";

export const COLLAGE_WIDTH = 1920;
export const COLLAGE_HEIGHT = 1080;

const COLORS = {
  maroon: "#711B2B",
  maroonDark: "#591320",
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
  statsBg: "#FAF7F3",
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
        // Proceed with onload image dimensions if decode throws after load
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

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.maroonDark;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 5, 0, Math.PI * 2);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = COLORS.goldLight;
  ctx.stroke();

  // Lotus / heritage crown motif
  ctx.fillStyle = COLORS.goldLight;
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius + 9);
  ctx.quadraticCurveTo(cx + 6.5, cy - radius + 16, cx, cy - radius + 21);
  ctx.quadraticCurveTo(cx - 6.5, cy - radius + 16, cx, cy - radius + 9);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - radius + 13);
  ctx.quadraticCurveTo(cx - 3.5, cy - radius + 16, cx - 2.5, cy - radius + 21);
  ctx.quadraticCurveTo(cx - 9, cy - radius + 20, cx - 10, cy - radius + 13);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 10, cy - radius + 13);
  ctx.quadraticCurveTo(cx + 3.5, cy - radius + 16, cx + 2.5, cy - radius + 21);
  ctx.quadraticCurveTo(cx + 9, cy - radius + 20, cx + 10, cy - radius + 13);
  ctx.fill();

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${Math.round(radius * 0.54)}px ${serifFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BJS", cx, cy + 4);

  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 ${Math.round(radius * 0.2)}px ${sansFont}`;
  ctx.fillText("EST. 1985", cx, cy + radius - 11);

  ctx.restore();
}

function tryLoadLogoImage(src: string): Promise<HTMLImageElement | null> {
  return loadImageElement(src).catch(() => null);
}

function drawContainedLogoBadge(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  padX: number,
  padY: number
) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, 11);
  ctx.fillStyle = COLORS.white;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  const innerW = w - padX * 2;
  const innerH = h - padY * 2;
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (imgW > 0 && imgH > 0) {
    const scale = Math.min(innerW / imgW, innerH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = x + (w - drawW) / 2;
    const drawY = y + (h - drawH) / 2;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }
  ctx.restore();
}

function drawPinIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(cx, cy - 2.5, 6.2, Math.PI, 0, false);
  ctx.bezierCurveTo(cx + 6.2, cy + 2.5, cx, cy + 8.5, cx, cy + 8.5);
  ctx.bezierCurveTo(cx, cy + 8.5, cx - 6.2, cy + 2.5, cx - 6.2, cy - 2.5);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy - 2.5, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.restore();
}

function drawMicIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawRoundedRectPath(ctx, cx - 3.2, cy - 8, 6.4, 9.5, 3.2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy - 1.5, 6, 0.15 * Math.PI, 0.85 * Math.PI, false);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy + 4.5);
  ctx.lineTo(cx, cy + 8);
  ctx.moveTo(cx - 3.5, cy + 8);
  ctx.lineTo(cx + 3.5, cy + 8);
  ctx.stroke();
  ctx.restore();
}

function drawFamiliesIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = COLORS.maroon;
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(cx - 7.5, cy - 1);
  ctx.lineTo(cx, cy - 8);
  ctx.lineTo(cx + 7.5, cy - 1);
  ctx.moveTo(cx - 5.2, cy + 0.8);
  ctx.lineTo(cx - 5.2, cy + 7.5);
  ctx.lineTo(cx + 5.2, cy + 7.5);
  ctx.lineTo(cx + 5.2, cy + 0.8);
  ctx.stroke();

  ctx.strokeStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(cx - 1.6, cy + 7.5);
  ctx.lineTo(cx - 1.6, cy + 2.5);
  ctx.lineTo(cx + 1.6, cy + 2.5);
  ctx.lineTo(cx + 1.6, cy + 7.5);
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
 * Draws an image with object-fit: cover semantics inside a rounded viewport.
 * Applies a 0.35 upper-third vertical bias when cropping taller images so faces stay visible.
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
    sw = imgH * targetRatio;
    sx = (imgW - sw) / 2;
  } else if (imgRatio < targetRatio) {
    sh = imgW / targetRatio;
    sy = (imgH - sh) * 0.35;
  }

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);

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
  report: ParsedDailyReport,
  photos: ThreeLocationPhotos
): Promise<GeneratedCollage> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [slotImages, bjsLogoImg, manthanLogoImg] = await Promise.all([
    Promise.all(
      photos.map(async ([p1, p2], idx) => {
        if (!p1 || !p2) {
          throw new Error(`Location ${idx + 1} is missing one or both photographs.`);
        }
        const [img1, img2] = await Promise.all([
          loadImageElement(p1.previewUrl),
          loadImageElement(p2.previewUrl),
        ]);
        return [img1, img2] as const;
      })
    ),
    tryLoadLogoImage("/logos/bjs-logo.png"),
    tryLoadLogoImage("/logos/manthan-logo.png"),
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
  // SECTION 1 – HEADER (y: 0..117)
  // ---------------------------------------------------------------------------
  const headerGrad = ctx.createLinearGradient(0, 0, 0, 112);
  headerGrad.addColorStop(0, "#7C1E30");
  headerGrad.addColorStop(1, "#621423");
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, COLLAGE_WIDTH, 112);

  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 112, COLLAGE_WIDTH, 5);
  ctx.fillStyle = COLORS.goldLight;
  ctx.fillRect(0, 112, COLLAGE_WIDTH, 1.5);

  // Official BJS & Manthan Logos (with fallback to vector emblem if unavailable)
  let titleStartX = 132;
  if (bjsLogoImg && manthanLogoImg) {
    drawContainedLogoBadge(ctx, bjsLogoImg, 36, 17, 134, 78, 10, 7);
    drawContainedLogoBadge(ctx, manthanLogoImg, 182, 17, 90, 78, 8, 5);
    titleStartX = 292;
  } else if (bjsLogoImg) {
    drawContainedLogoBadge(ctx, bjsLogoImg, 36, 17, 134, 78, 10, 7);
    titleStartX = 190;
  } else if (manthanLogoImg) {
    drawContainedLogoBadge(ctx, manthanLogoImg, 36, 17, 90, 78, 8, 5);
    titleStartX = 146;
  } else {
    drawBjsEmblem(ctx, 76, 56, 36, serifFamily, sansFamily);
  }

  // Main Title & Subtitle
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.white;
  ctx.font = `700 38px ${serifFamily}`;
  ctx.fillText("MANTHAN PROGRAM UPDATE", titleStartX, 54);

  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `600 15px ${sansFamily}`;
  ctx.fillText(
    "BHARATIYA JAIN SANGHATANA (BJS)   •   PRAVAKTA DAILY 3-LOCATION REPORT",
    titleStartX + 2,
    83
  );

  // Day Totals Summary Plaque
  const summaryX = 1236;
  const summaryY = 21;
  const summaryW = 382;
  const summaryH = 70;

  ctx.save();
  drawRoundedRectPath(ctx, summaryX, summaryY, summaryW, summaryH, 11);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = "rgba(201, 164, 92, 0.7)";
  ctx.stroke();

  const summaryMidX = summaryX + summaryW / 2;
  ctx.strokeStyle = "rgba(201, 164, 92, 0.45)";
  ctx.beginPath();
  ctx.moveTo(summaryMidX, summaryY + 14);
  ctx.lineTo(summaryMidX, summaryY + summaryH - 14);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 11px ${sansFamily}`;
  ctx.fillText("TOTAL JAIN FAMILIES", summaryX + summaryW * 0.25, summaryY + 24);
  ctx.fillText("TOTAL ATTENDEES", summaryX + summaryW * 0.75, summaryY + 24);

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 24px ${sansFamily}`;
  ctx.fillText(
    report.totalFamilies.toLocaleString("en-IN"),
    summaryX + summaryW * 0.25,
    summaryY + 54
  );
  ctx.fillText(
    report.grandTotalAttendees.toLocaleString("en-IN"),
    summaryX + summaryW * 0.75,
    summaryY + 54
  );
  ctx.restore();

  // Visit Date Plaque
  const dateBoxX = 1638;
  const dateBoxY = 21;
  const dateBoxW = 246;
  const dateBoxH = 70;

  ctx.save();
  drawRoundedRectPath(ctx, dateBoxX, dateBoxY, dateBoxW, dateBoxH, 11);
  ctx.fillStyle = "rgba(255, 255, 255, 0.11)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 11px ${sansFamily}`;
  ctx.fillText("VISIT DATE", dateBoxX + dateBoxW / 2, dateBoxY + 24);

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 25px ${sansFamily}`;
  ctx.fillText(report.formattedDate, dateBoxX + dateBoxW / 2, dateBoxY + 54);
  ctx.restore();

  // ---------------------------------------------------------------------------
  // SECTION 2 – THREE LOCATION COLUMNS (y: 136..1016)
  // ---------------------------------------------------------------------------
  const marginX = 36;
  const colGap = 24;
  const colW = (COLLAGE_WIDTH - marginX * 2 - colGap * 2) / 3; // 600px
  const colY = 136;
  const colH = 880;

  report.locations.forEach((loc, idx) => {
    const x = marginX + idx * (colW + colGap);
    const [img1, img2] = slotImages[idx];

    // Column Card Container
    ctx.save();
    ctx.shadowColor = "rgba(37, 37, 37, 0.08)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 5;
    drawRoundedRectPath(ctx, x, colY, colW, colH, 16);
    ctx.fillStyle = COLORS.white;
    ctx.fill();
    ctx.restore();

    // Column Top Maroon Banner (y: 136..182)
    ctx.save();
    drawRoundedRectPath(ctx, x, colY, colW, colH, 16);
    ctx.clip();
    ctx.fillStyle = COLORS.maroon;
    ctx.fillRect(x, colY, colW, 46);
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(x, colY + 46, colW, 2.5);
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, colY, colW, colH, 16);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = COLORS.cardBorder;
    ctx.stroke();
    ctx.restore();

    // Banner Text: Location Number (left) & State (right)
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const fittedLocNum = fitSingleLineText(
      ctx,
      loc.locationNumber.toUpperCase(),
      240,
      15,
      12,
      "800",
      sansFamily
    );
    ctx.fillStyle = COLORS.goldLight;
    ctx.font = `800 ${fittedLocNum.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedLocNum.text, x + 18, colY + 23);

    ctx.textAlign = "right";
    const fittedState = fitSingleLineText(
      ctx,
      loc.state,
      300,
      15,
      12,
      "700",
      sansFamily
    );
    ctx.fillStyle = COLORS.white;
    ctx.font = `700 ${fittedState.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedState.text, x + colW - 18, colY + 23);

    // Location Details Block (y: 184..310)
    const innerPad = 16;
    const row1Y = colY + 60; // 196

    // Pin Icon + Location Name
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + innerPad + 16, row1Y + 18, 16, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.maroonTint;
    ctx.fill();
    drawPinIcon(ctx, x + innerPad + 16, row1Y + 18);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = COLORS.mutedText;
    ctx.font = `600 12px ${sansFamily}`;
    ctx.fillText("Location", x + innerPad + 42, row1Y + 13);

    const fittedLocName = fitSingleLineText(
      ctx,
      loc.locationName,
      colW - innerPad * 2 - 44,
      23,
      16,
      "700",
      sansFamily
    );
    ctx.fillStyle = COLORS.darkText;
    ctx.font = `700 ${fittedLocName.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedLocName.text, x + innerPad + 42, row1Y + 38);
    ctx.restore();

    // Subtle divider between row 1 and row 2
    ctx.strokeStyle = COLORS.hairline;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x + innerPad, colY + 112);
    ctx.lineTo(x + colW - innerPad, colY + 112);
    ctx.stroke();

    // Row 2: Pravakta (left) & Jain Families (right)
    const row2Y = colY + 122; // 258
    const famSplitX = x + 386;

    // Pravakta
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + innerPad + 16, row2Y + 20, 16, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.maroonTint;
    ctx.fill();
    drawMicIcon(ctx, x + innerPad + 16, row2Y + 20);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = COLORS.mutedText;
    ctx.font = `600 12px ${sansFamily}`;
    ctx.fillText("Pravakta", x + innerPad + 42, row2Y + 14);

    const fittedPravakta = fitSingleLineText(
      ctx,
      loc.pravaktaName,
      famSplitX - (x + innerPad + 42) - 12,
      17,
      13,
      "700",
      sansFamily
    );
    ctx.fillStyle = COLORS.darkText;
    ctx.font = `700 ${fittedPravakta.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedPravakta.text, x + innerPad + 42, row2Y + 37);
    ctx.restore();

    // Vertical hairline before Families
    ctx.strokeStyle = COLORS.hairline;
    ctx.beginPath();
    ctx.moveTo(famSplitX, row2Y + 2);
    ctx.lineTo(famSplitX, row2Y + 42);
    ctx.stroke();

    // Jain Families
    ctx.save();
    const famIconCx = famSplitX + 26;
    ctx.beginPath();
    ctx.arc(famIconCx, row2Y + 20, 16, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.maroonTint;
    ctx.fill();
    drawFamiliesIcon(ctx, famIconCx, row2Y + 20);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = COLORS.mutedText;
    ctx.font = `600 12px ${sansFamily}`;
    ctx.fillText("Jain Families", famIconCx + 24, row2Y + 14);

    const famValStr = loc.jainFamilies.toLocaleString("en-IN");
    const fittedFam = fitSingleLineText(
      ctx,
      famValStr,
      x + colW - innerPad - (famIconCx + 24),
      20,
      15,
      "800",
      sansFamily
    );
    ctx.fillStyle = COLORS.maroon;
    ctx.font = `800 ${fittedFam.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedFam.text, famIconCx + 24, row2Y + 38);
    ctx.restore();

    // Attendee Statistics Strip (y: 312..374)
    const statsX = x + 14;
    const statsY = colY + 176; // 312
    const statsW = colW - 28; // 572
    const statsH = 62;

    ctx.save();
    drawRoundedRectPath(ctx, statsX, statsY, statsW, statsH, 10);
    ctx.fillStyle = COLORS.statsBg;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = COLORS.goldBorder;
    ctx.stroke();

    const demoMetrics = [
      { label: "Male", val: loc.maleAttendees.toLocaleString("en-IN") },
      { label: "Female", val: loc.femaleAttendees.toLocaleString("en-IN") },
      { label: "Youth", val: loc.youthAttendees.toLocaleString("en-IN") },
    ];
    const cellW = 136;

    demoMetrics.forEach((m, mIdx) => {
      const cx = statsX + mIdx * cellW + cellW / 2;
      if (mIdx > 0) {
        ctx.strokeStyle = COLORS.cardBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(statsX + mIdx * cellW, statsY + 12);
        ctx.lineTo(statsX + mIdx * cellW, statsY + statsH - 12);
        ctx.stroke();
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = COLORS.mutedText;
      ctx.font = `600 12px ${sansFamily}`;
      ctx.fillText(m.label, cx, statsY + 21);

      const fittedNum = fitSingleLineText(
        ctx,
        m.val,
        cellW - 14,
        23,
        15,
        "700",
        sansFamily
      );
      ctx.fillStyle = COLORS.darkText;
      ctx.font = `700 ${fittedNum.fontSize}px ${sansFamily}`;
      ctx.fillText(fittedNum.text, cx, statsY + 49);
    });

    // Prominent Total Cell inside Attendee Strip
    const totX = statsX + 3 * cellW + 6;
    const totY = statsY + 5;
    const totW = statsX + statsW - 6 - totX; // ~152px
    const totH = statsH - 10; // 52px

    drawRoundedRectPath(ctx, totX, totY, totW, totH, 8);
    ctx.fillStyle = COLORS.maroon;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();

    const totCx = totX + totW / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.goldLight;
    ctx.font = `700 11px ${sansFamily}`;
    ctx.fillText("TOTAL", totCx, totY + 18);

    const totStr = loc.totalAttendees.toLocaleString("en-IN");
    const fittedTot = fitSingleLineText(
      ctx,
      totStr,
      totW - 14,
      25,
      16,
      "800",
      sansFamily
    );
    ctx.fillStyle = COLORS.white;
    ctx.font = `800 ${fittedTot.fontSize}px ${sansFamily}`;
    ctx.fillText(fittedTot.text, totCx, totY + 44);
    ctx.restore();

    // Two Large Stacked Photographs (y: 388..1002, each 572 x 300)
    const photoX = x + 14;
    const photoW = colW - 28; // 572
    const photoH = 300;
    const photo1Y = colY + 252; // 388
    const photo2Y = photo1Y + photoH + 14; // 702

    drawCoverImageRounded(ctx, img1, photoX, photo1Y, photoW, photoH, 12);
    drawCoverImageRounded(ctx, img2, photoX, photo2Y, photoW, photoH, 12);
  });

  // ---------------------------------------------------------------------------
  // SECTION 5 – FOOTER (y: 1030..1080)
  // ---------------------------------------------------------------------------
  const footerY = 1030;
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, footerY, COLLAGE_WIDTH, 3);

  ctx.fillStyle = COLORS.maroon;
  ctx.fillRect(0, footerY + 3, COLLAGE_WIDTH, COLLAGE_HEIGHT - (footerY + 3));

  const footerTextY = footerY + 27;
  ctx.textBaseline = "middle";

  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.white;
  ctx.font = `700 17px ${sansFamily}`;
  ctx.fillText("BHARATIYA JAIN SANGHATANA", marginX, footerTextY);

  ctx.save();
  ctx.translate(COLLAGE_WIDTH / 2, footerTextY);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(-4.5, -4.5, 9, 9);
  ctx.restore();

  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.goldLight;
  ctx.font = `700 17px ${sansFamily}`;
  ctx.fillText("MANTHAN PROGRAM", COLLAGE_WIDTH - marginX, footerTextY);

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
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

import { jsPDF } from 'jspdf';
import {
  AnalysisField,
  EpistemicStatus,
  StructuredImageAnalysis,
} from '../db/schema';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';

export interface PdfReportInput {
  title: string;
  examinationName?: string;
  imageDataUrl: string;
  analysis: StructuredImageAnalysis;
  createdAt?: string;
  language: AppLanguage;
}

const PAGE_W = 1400;
const PAGE_H = 1980; // Exact A4 aspect ratio (1 : 1.4142)
const MARGIN_X = 76;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const HEADER_BOTTOM_Y = 180;
const CONT_HEADER_BOTTOM_Y = 104;
const FOOTER_TOP_Y = PAGE_H - 134;

function drawRoundedRect(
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

function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  drawRoundedRect(ctx, x, y, size, size, size * 0.28);
  ctx.fillStyle = '#101D30';
  ctx.fill();

  const scale = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Corner brackets (#20B8A6)
  ctx.strokeStyle = '#20B8A6';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.lineTo(4, 6);
  ctx.quadraticCurveTo(4, 4, 6, 4);
  ctx.lineTo(8, 4);
  ctx.moveTo(16, 4);
  ctx.lineTo(18, 4);
  ctx.quadraticCurveTo(20, 4, 20, 6);
  ctx.lineTo(20, 8);
  ctx.moveTo(20, 16);
  ctx.lineTo(20, 18);
  ctx.quadraticCurveTo(20, 20, 18, 20);
  ctx.lineTo(16, 20);
  ctx.moveTo(8, 20);
  ctx.lineTo(6, 20);
  ctx.quadraticCurveTo(4, 20, 4, 18);
  ctx.lineTo(4, 16);
  ctx.stroke();

  // Center ring (#FFFFFF)
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(12, 12, 3.25, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks (#6389E8)
  ctx.strokeStyle = '#6389E8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(12, 6.5);
  ctx.lineTo(12, 8.2);
  ctx.moveTo(12, 15.8);
  ctx.lineTo(12, 17.5);
  ctx.moveTo(6.5, 12);
  ctx.lineTo(8.2, 12);
  ctx.moveTo(15.8, 12);
  ctx.lineTo(17.5, 12);
  ctx.stroke();

  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const clean = (text || '').replace(/\r\n/g, '\n').trim();
  if (!clean) return [];

  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = word;
        } else {
          // Break an extra-long single token gracefully
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        }
      }
    }

    if (current) lines.push(current);
  }

  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode radiographic image for PDF export.'));
    img.src = src;
  });
}

function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return cleaned || 'Analysis';
}

export async function exportAnalysisPdfReport(
  input: PdfReportInput
): Promise<string> {
  if (typeof document === 'undefined') {
    throw new Error('PDF export requires a browser environment.');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const lang = input.language;
  const isRtl = lang === 'ar';
  const t = TRANSLATIONS[lang];
  const fontFamily = isRtl
    ? '"IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif'
    : '"Plus Jakarta Sans", "IBM Plex Sans Arabic", sans-serif';

  const locale = isRtl ? 'ar-SA' : 'en-US';
  const dateObj = input.createdAt ? new Date(input.createdAt) : new Date();
  const formattedDateTime = dateObj.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const reportTitle = isRtl
    ? 'تقرير تحليل الوضعية والصورة الشعاعية'
    : 'Radiographic Positioning & Image Analysis Report';
  const reportDateLabel = isRtl ? 'تاريخ ووقت التحليل:' : 'Analyzed:';
  const examLabel = isRtl ? 'الفحص / الإسقاط المحدّد' : 'Examination & Identified Projection';
  const imageSectionTitle = isRtl
    ? 'الصورة المرفوعة الأصلية'
    : 'Original Uploaded Radiograph / Setup';
  const positioningSectionTitle = isRtl
    ? 'تقييم الوضعية والمعايير التقنية'
    : 'Positioning Assessment & Technical Factors';
  const qualitySectionTitle = isRtl
    ? 'تقييم جودة الصورة والمعايير'
    : 'Image Quality Assessment & Criteria';
  const errorsSectionTitle = isRtl
    ? 'الأخطاء المحتملة والتصحيحات الموصى بها'
    : 'Potential Positioning Errors & Suggested Corrections';
  const explanationSectionTitle = isRtl
    ? 'الملخص والشرح التعليمي'
    : 'Educational Takeaway & Explanation';
  const disclaimerText = isRtl
    ? 'إخلاء مسؤولية تعليمي: هذا التقرير مرجع تعليمي مدعوم بالذكاء الاصطناعي من RadioGuide لأغراض التعلّم ومراجعة وضعيات التصوير فقط، ولا يُعد تشخيصاً سريرياً أو بديلاً عن التقييم الطبي المتخصص.'
    : 'Educational Disclaimer: This report is an AI-assisted educational reference generated by RadioGuide for student learning and positioning review. It is not a clinical diagnosis or substitute for qualified medical interpretation.';

  const getEpistemicText = (status: EpistemicStatus) =>
    t.epistemic[status] ?? t.epistemic.cannot_determine;

  const detectedTypeText =
    input.analysis.detectedImageType === 'positioning_setup'
      ? t.analysis.detectedSetup
      : input.analysis.detectedImageType === 'radiographic_image'
        ? t.analysis.detectedRadiograph
        : t.analysis.detectedUncertain;

  const criteriaItems = input.analysis.positioningEvaluation.criteriaChecklist;
  const hasIssue =
    criteriaItems.some((c) => c.status === 'potential_issue') ||
    input.analysis.possiblePositioningErrors.length > 0;
  const adequateCount = criteriaItems.filter(
    (c) => c.status === 'observed_adequate'
  ).length;
  const qualityStatus =
    input.analysis.detectedImageType === 'uncertain'
      ? { label: t.analysis.qualityUncertain, color: '#B45309' }
      : hasIssue
        ? { label: t.analysis.qualityNeedsReview, color: '#B45309' }
        : adequateCount >= 2 ||
            (criteriaItems.length > 0 && adequateCount === criteriaItems.length)
          ? { label: t.analysis.qualityGood, color: '#0F8C7D' }
          : { label: t.analysis.qualityLimited, color: '#3B62C9' };

  const pages: HTMLCanvasElement[] = [];
  let canvas!: HTMLCanvasElement;
  let ctx!: CanvasRenderingContext2D;
  let cursorY = 0;

  const startX = isRtl ? PAGE_W - MARGIN_X : MARGIN_X;
  const endX = isRtl ? MARGIN_X : PAGE_W - MARGIN_X;

  const configureText = (
    size: number,
    weight: '400' | '500' | '600' | '700',
    color: string,
    align: 'start' | 'end' = 'start'
  ) => {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
  };

  const createPage = (isFirstPage: boolean) => {
    canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize PDF canvas renderer.');
    }
    ctx = context;

    // Clean Clinical White background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    // Subtle top accent stripe
    ctx.fillStyle = '#101D30';
    ctx.fillRect(0, 0, PAGE_W, 10);
    ctx.fillStyle = '#20B8A6';
    ctx.fillRect(isRtl ? PAGE_W - 340 : 0, 0, 340, 10);

    if (isFirstPage) {
      const logoSize = 62;
      const logoX = isRtl ? PAGE_W - MARGIN_X - logoSize : MARGIN_X;
      drawBrandMark(ctx, logoX, 42, logoSize);

      const brandTextX = isRtl
        ? PAGE_W - MARGIN_X - logoSize - 18
        : MARGIN_X + logoSize + 18;

      configureText(28, '700', '#101D30', 'start');
      ctx.fillText('RadioGuide', brandTextX, 44);

      configureText(15, '500', '#64748B', 'start');
      ctx.fillText(t.common.tagline, brandTextX, 80);

      // Right/End metadata column
      configureText(15, '600', '#0F8C7D', 'end');
      ctx.fillText(detectedTypeText, endX, 48);

      configureText(15, '500', '#64748B', 'end');
      ctx.fillText(`${reportDateLabel} ${formattedDateTime}`, endX, 74);

      // Report Main Title
      configureText(24, '700', '#101D30', 'start');
      ctx.fillText(reportTitle, startX, 126);

      // Hairline divider
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, 166);
      ctx.lineTo(PAGE_W - MARGIN_X, 166);
      ctx.stroke();

      cursorY = HEADER_BOTTOM_Y;
    } else {
      const logoSize = 36;
      const logoX = isRtl ? PAGE_W - MARGIN_X - logoSize : MARGIN_X;
      drawBrandMark(ctx, logoX, 34, logoSize);

      const brandTextX = isRtl
        ? PAGE_W - MARGIN_X - logoSize - 14
        : MARGIN_X + logoSize + 14;
      configureText(18, '700', '#101D30', 'start');
      ctx.fillText(`RadioGuide — ${reportTitle}`, brandTextX, 41);

      configureText(14, '500', '#64748B', 'end');
      ctx.fillText(formattedDateTime, endX, 44);

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, 88);
      ctx.lineTo(PAGE_W - MARGIN_X, 88);
      ctx.stroke();

      cursorY = CONT_HEADER_BOTTOM_Y;
    }

    pages.push(canvas);
  };

  const ensureSpace = (neededHeight: number) => {
    if (cursorY + neededHeight > FOOTER_TOP_Y) {
      createPage(false);
    }
  };

  const drawSectionHeading = (heading: string) => {
    ensureSpace(56);
    configureText(20, '700', '#101D30', 'start');
    ctx.fillText(heading, startX, cursorY);
    cursorY += 32;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, cursorY);
    ctx.lineTo(PAGE_W - MARGIN_X, cursorY);
    ctx.stroke();
    cursorY += 16;
  };

  // Start Page 1
  createPage(true);

  // 1. Examination & Projection Banner (#101D30)
  const displayExam =
    input.examinationName?.trim() ||
    input.title?.trim() ||
    input.analysis.identifiedProjection.value;
  const projectionValue = input.analysis.identifiedProjection.value;
  const projectionNote = input.analysis.identifiedProjection.note;
  const showSeparateExam =
    displayExam.toLowerCase() !== projectionValue.toLowerCase();

  configureText(16, '400', '#CBD5E1');
  const noteLines = wrapText(ctx, projectionNote, CONTENT_W - 60);
  const bannerHeight =
    96 + (showSeparateExam ? 30 : 0) + Math.max(1, noteLines.length) * 24 + 18;

  ensureSpace(bannerHeight + 20);
  drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, bannerHeight, 16);
  ctx.fillStyle = '#101D30';
  ctx.fill();

  let innerY = cursorY + 22;
  const innerStartX = isRtl ? PAGE_W - MARGIN_X - 28 : MARGIN_X + 28;
  const innerEndX = isRtl ? MARGIN_X + 28 : PAGE_W - MARGIN_X - 28;

  configureText(14, '600', '#20B8A6', 'start');
  ctx.fillText(examLabel, innerStartX, innerY);

  configureText(14, '600', '#94A3B8', 'end');
  ctx.fillText(
    getEpistemicText(input.analysis.identifiedProjection.epistemicStatus),
    innerEndX,
    innerY
  );
  innerY += 28;

  configureText(26, '700', '#FFFFFF', 'start');
  ctx.fillText(projectionValue, innerStartX, innerY);
  innerY += 38;

  if (showSeparateExam) {
    configureText(16, '600', '#9BB6F7', 'start');
    ctx.fillText(displayExam, innerStartX, innerY);
    innerY += 28;
  }

  configureText(16, '400', '#CBD5E1', 'start');
  for (const line of noteLines) {
    ctx.fillText(line, innerStartX, innerY);
    innerY += 24;
  }

  cursorY += bannerHeight + 24;

  // 2. Original Uploaded Radiograph / Positioning Image
  const uploadedImg = await loadImage(input.imageDataUrl);
  drawSectionHeading(imageSectionTitle);

  const frameW = CONTENT_W;
  const maxImgH = 520;
  const minImgH = 260;
  const naturalRatio =
    (uploadedImg.naturalWidth || uploadedImg.width) /
    Math.max(1, uploadedImg.naturalHeight || uploadedImg.height);
  const fittedH = Math.max(
    minImgH,
    Math.min(maxImgH, Math.round((frameW - 40) / Math.max(0.4, naturalRatio)))
  );
  const frameH = fittedH + 36;

  ensureSpace(frameH + 40);
  drawRoundedRect(ctx, MARGIN_X, cursorY, frameW, frameH, 16);
  ctx.fillStyle = '#0B1626';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const innerBoxW = frameW - 36;
  const innerBoxH = frameH - 36;
  let drawW = innerBoxW;
  let drawH = drawW / naturalRatio;
  if (drawH > innerBoxH) {
    drawH = innerBoxH;
    drawW = drawH * naturalRatio;
  }
  const imgX = MARGIN_X + (frameW - drawW) / 2;
  const imgY = cursorY + (frameH - drawH) / 2;
  ctx.drawImage(uploadedImg, imgX, imgY, drawW, drawH);

  cursorY += frameH + 26;

  // 3. Positioning Assessment & Technical Factors (2-column grid)
  drawSectionHeading(positioningSectionTitle);

  const factors: Array<{ label: string; field: AnalysisField }> = [
    { label: t.analysis.secPatientPos, field: input.analysis.patientPosition },
    { label: t.analysis.secPartPos, field: input.analysis.partPosition },
    { label: t.analysis.secCentralRay, field: input.analysis.centralRay },
    { label: t.analysis.secImageReceptor, field: input.analysis.imageReceptor },
    { label: t.analysis.secSid, field: input.analysis.sid },
    {
      label: t.analysis.factorRespiration,
      field: input.analysis.respiration ?? {
        value: t.analysis.respirationUnavailable,
        epistemicStatus: 'cannot_determine',
        note: input.analysis.imageReceptor.note,
      },
    },
  ];

  const colGap = 20;
  const colW = (CONTENT_W - colGap) / 2;

  for (let i = 0; i < factors.length; i += 2) {
    const pair = factors.slice(i, i + 2);
    const prepared = pair.map((item) => {
      configureText(15, '700', '#101D30');
      const valLines = wrapText(ctx, item.field.value, colW - 36);
      configureText(14, '400', '#475569');
      const fNoteLines = wrapText(ctx, item.field.note, colW - 36);
      const cardH =
        20 +
        24 +
        Math.max(1, valLines.length) * 24 +
        8 +
        Math.max(1, fNoteLines.length) * 21 +
        18;
      return { item, valLines, fNoteLines, cardH };
    });

    const rowH = Math.max(...prepared.map((p) => p.cardH));
    ensureSpace(rowH + 16);

    prepared.forEach((entry, colIdx) => {
      const boxX = isRtl
        ? colIdx === 0
          ? PAGE_W - MARGIN_X - colW
          : MARGIN_X
        : colIdx === 0
          ? MARGIN_X
          : MARGIN_X + colW + colGap;

      drawRoundedRect(ctx, boxX, cursorY, colW, rowH, 12);
      ctx.fillStyle = '#F5F8FC';
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      const textStart = isRtl ? boxX + colW - 18 : boxX + 18;
      const textEnd = isRtl ? boxX + 18 : boxX + colW - 18;
      let yPos = cursorY + 16;

      configureText(13, '600', '#64748B', 'start');
      ctx.fillText(entry.item.label, textStart, yPos);

      configureText(12, '600', '#0F8C7D', 'end');
      ctx.fillText(
        getEpistemicText(entry.item.field.epistemicStatus),
        textEnd,
        yPos
      );
      yPos += 24;

      configureText(16, '700', '#101D30', 'start');
      for (const l of entry.valLines) {
        ctx.fillText(l, textStart, yPos);
        yPos += 24;
      }
      yPos += 6;

      configureText(14, '400', '#475569', 'start');
      for (const l of entry.fNoteLines) {
        ctx.fillText(l, textStart, yPos);
        yPos += 21;
      }
    });

    cursorY += rowH + 16;
  }

  // Positioning Evaluation Summary box
  configureText(15, '400', '#334155');
  const evalSummaryLines = wrapText(
    ctx,
    input.analysis.positioningEvaluation.summary,
    CONTENT_W - 40
  );
  const evalSummaryH = 54 + Math.max(1, evalSummaryLines.length) * 23;
  ensureSpace(evalSummaryH + 22);
  drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, evalSummaryH, 12);
  ctx.fillStyle = '#F5F8FC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  let ey = cursorY + 16;
  const eStart = isRtl ? PAGE_W - MARGIN_X - 20 : MARGIN_X + 20;
  configureText(14, '700', '#101D30', 'start');
  ctx.fillText(t.analysis.secEvaluation, eStart, ey);
  ey += 26;
  configureText(15, '400', '#334155', 'start');
  for (const l of evalSummaryLines) {
    ctx.fillText(l, eStart, ey);
    ey += 23;
  }
  cursorY += evalSummaryH + 24;

  // 4. Image Quality Assessment & Criteria
  drawSectionHeading(qualitySectionTitle);

  ensureSpace(44);
  configureText(16, '700', qualityStatus.color, 'start');
  ctx.fillText(
    `${t.analysis.imageQualityTitle}: ${qualityStatus.label}`,
    startX,
    cursorY
  );
  cursorY += 32;

  for (const crit of criteriaItems) {
    const statusLabel =
      crit.status === 'observed_adequate'
        ? t.analysis.statusAdequate
        : crit.status === 'potential_issue'
          ? t.analysis.statusIssue
          : t.analysis.statusCannotVerify;
    const statusColor =
      crit.status === 'observed_adequate'
        ? '#0F8C7D'
        : crit.status === 'potential_issue'
          ? '#B45309'
          : '#64748B';

    configureText(15, '400', '#475569');
    const detailLines = wrapText(ctx, crit.detail, CONTENT_W - 44);
    const critH = 48 + Math.max(1, detailLines.length) * 22 + 12;

    ensureSpace(critH + 12);
    drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, critH, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const cStart = isRtl ? PAGE_W - MARGIN_X - 20 : MARGIN_X + 20;
    const cEnd = isRtl ? MARGIN_X + 20 : PAGE_W - MARGIN_X - 20;
    let cy = cursorY + 14;

    configureText(16, '700', '#101D30', 'start');
    ctx.fillText(crit.criterion, cStart, cy);

    configureText(14, '600', statusColor, 'end');
    ctx.fillText(statusLabel, cEnd, cy);
    cy += 28;

    configureText(14, '400', '#475569', 'start');
    for (const l of detailLines) {
      ctx.fillText(l, cStart, cy);
      cy += 22;
    }

    cursorY += critH + 12;
  }

  cursorY += 14;

  // 5. Potential Positioning Errors & Suggested Corrections
  drawSectionHeading(errorsSectionTitle);

  if (input.analysis.possiblePositioningErrors.length === 0) {
    ensureSpace(64);
    drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, 56, 12);
    ctx.fillStyle = '#E8F8F5';
    ctx.fill();
    ctx.strokeStyle = '#20B8A6';
    ctx.lineWidth = 1;
    ctx.stroke();
    configureText(15, '600', '#0F8C7D', 'start');
    ctx.fillText(
      t.analysis.noErrors,
      isRtl ? PAGE_W - MARGIN_X - 20 : MARGIN_X + 20,
      cursorY + 18
    );
    cursorY += 74;
  } else {
    for (const errItem of input.analysis.possiblePositioningErrors) {
      configureText(15, '400', '#334155');
      const impactLines = wrapText(
        ctx,
        `${t.analysis.impactLabel}: ${errItem.impact}`,
        CONTENT_W - 44
      );
      const corrLines = wrapText(
        ctx,
        `${t.analysis.recommendedCorrections}: ${errItem.correction}`,
        CONTENT_W - 44
      );
      const errH =
        44 +
        impactLines.length * 22 +
        8 +
        corrLines.length * 22 +
        18;

      ensureSpace(errH + 14);
      drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, errH, 12);
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      const eX = isRtl ? PAGE_W - MARGIN_X - 20 : MARGIN_X + 20;
      let eyPos = cursorY + 16;

      configureText(16, '700', '#92400E', 'start');
      ctx.fillText(errItem.error, eX, eyPos);
      eyPos += 28;

      configureText(14, '400', '#334155', 'start');
      for (const l of impactLines) {
        ctx.fillText(l, eX, eyPos);
        eyPos += 22;
      }
      eyPos += 8;

      configureText(14, '600', '#0F8C7D', 'start');
      for (const l of corrLines) {
        ctx.fillText(l, eX, eyPos);
        eyPos += 22;
      }

      cursorY += errH + 14;
    }
  }

  cursorY += 12;

  // 6. Educational Takeaway & Explanation
  drawSectionHeading(explanationSectionTitle);

  const explanationText = [
    input.analysis.keyTakeaway?.trim(),
    input.analysis.educationalExplanation?.trim(),
  ]
    .filter(Boolean)
    .join('\n\n');

  configureText(15, '400', '#334155');
  const expLines = wrapText(ctx, explanationText, CONTENT_W - 40);
  const lineH = 24;

  // Chunk explanation cleanly across pages if long
  let idx = 0;
  while (idx < expLines.length) {
    const availableH = FOOTER_TOP_Y - cursorY - 32;
    const maxLinesFit = Math.max(1, Math.floor(availableH / lineH));
    const slice = expLines.slice(idx, idx + maxLinesFit);
    const boxH = slice.length * lineH + 30;

    drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, boxH, 12);
    ctx.fillStyle = '#F5F8FC';
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const tx = isRtl ? PAGE_W - MARGIN_X - 20 : MARGIN_X + 20;
    let ty = cursorY + 15;
    configureText(15, '400', '#334155', 'start');
    for (const line of slice) {
      if (line) ctx.fillText(line, tx, ty);
      ty += lineH;
    }

    idx += slice.length;
    cursorY += boxH + 18;
    if (idx < expLines.length) {
      createPage(false);
    }
  }

  // Stamp Educational Disclaimer + Page Numbers on every rendered page
  const totalPages = pages.length;
  pages.forEach((pageCanvas, pageIndex) => {
    const pCtx = pageCanvas.getContext('2d');
    if (!pCtx) return;
    ctx = pCtx;

    const footY = PAGE_H - 118;
    drawRoundedRect(pCtx, MARGIN_X, footY, CONTENT_W, 64, 10);
    pCtx.fillStyle = '#F5F8FC';
    pCtx.fill();
    pCtx.strokeStyle = '#E2E8F0';
    pCtx.lineWidth = 1;
    pCtx.stroke();

    configureText(12, '500', '#475569', 'start');
    const discLines = wrapText(pCtx, disclaimerText, CONTENT_W - 32);
    const dx = isRtl ? PAGE_W - MARGIN_X - 16 : MARGIN_X + 16;
    let dy = footY + 12;
    for (const l of discLines.slice(0, 2)) {
      pCtx.fillText(l, dx, dy);
      dy += 20;
    }

    const pageTag = isRtl
      ? `صفحة ${pageIndex + 1} من ${totalPages}`
      : `Page ${pageIndex + 1} of ${totalPages}`;
    configureText(12, '500', '#64748B', 'start');
    pCtx.fillText(t.credits.copyright, startX, PAGE_H - 42);
    configureText(12, '600', '#101D30', 'end');
    pCtx.fillText(pageTag, endX, PAGE_H - 42);
  });

  // Pack rendered pages into real downloadable A4 PDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((pageCanvas, idx) => {
    if (idx > 0) pdf.addPage('a4', 'portrait');
    const imgData = pageCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const dateStamp = dateObj.toISOString().slice(0, 10);
  const filename = `RadioGuide-Report-${sanitizeFilename(displayExam)}-${dateStamp}.pdf`;
  pdf.save(filename);
  return filename;
}

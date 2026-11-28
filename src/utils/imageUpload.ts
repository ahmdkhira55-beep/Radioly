export interface PreparedImageResult {
  dataUrl: string;
  mimeType: string;
  fileName: string;
}

const EXTENSION_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jpe: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  avif: 'image/avif',
};

const GEMINI_NATIVE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_RAW_FILE_BYTES = 25 * 1024 * 1024;
const OPTIMIZE_THRESHOLD_BYTES = 2.5 * 1024 * 1024;
const MAX_DIMENSION_PX = 1600;

function inferMimeType(file: File): string {
  const rawType = (file.type || '').trim().toLowerCase();
  if (rawType === 'image/jpg' || rawType === 'image/pjpeg') return 'image/jpeg';
  if (rawType === 'image/x-png') return 'image/png';
  if (rawType.startsWith('image/')) return rawType;

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_TO_MIME[ext] ?? '';
}

type UploadLanguage = 'en' | 'ar';

const UPLOAD_ERRORS: Record<
  UploadLanguage,
  {
    readFailed: string;
    decodeFailed: string;
    heicUnsupported: string;
    invalidFormat: string;
    tooLarge: string;
    dimensionsFailed: string;
    processorFailed: string;
  }
> = {
  en: {
    readFailed: 'Could not read the selected image file.',
    decodeFailed:
      'This image format could not be decoded by your browser. Please try JPG or PNG.',
    heicUnsupported:
      'HEIC/HEIF photos are not supported directly. Please convert or export the image as JPG or PNG.',
    invalidFormat: 'Please choose a valid JPG, PNG, or WebP image file.',
    tooLarge: 'Image file is larger than 25 MB. Please select a smaller image.',
    dimensionsFailed: 'Unable to read image dimensions.',
    processorFailed: 'Could not initialize image processor.',
  },
  ar: {
    readFailed: 'تعذرت قراءة ملف الصورة المختار.',
    decodeFailed:
      'لم يتمكن المتصفح من فك ترميز هذه الصورة. يرجى تجربة صيغة JPG أو PNG.',
    heicUnsupported:
      'صور HEIC/HEIF غير مدعومة مباشرة. يرجى تحويل الصورة أو تصديرها بصيغة JPG أو PNG.',
    invalidFormat: 'يرجى اختيار ملف صورة صالح بصيغة JPG أو PNG أو WebP.',
    tooLarge: 'حجم ملف الصورة أكبر من 25 ميجابايت. يرجى اختيار صورة أصغر.',
    dimensionsFailed: 'تعذرت قراءة أبعاد الصورة.',
    processorFailed: 'تعذر تهيئة معالج الصور.',
  },
};

function readAsDataUrl(file: File, msg: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result);
      } else {
        reject(new Error(msg));
      }
    };
    reader.onerror = () => reject(new Error(msg));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string, msg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(msg));
    img.src = src;
  });
}

/**
 * Validates and prepares an uploaded image for reliable preview and Gemini Vision upload.
 * - Normalizes missing or alias MIME types (e.g., image/jpg -> image/jpeg)
 * - Converts BMP/AVIF or downscales oversized >2.5 MB camera photos cleanly to <=1600px JPEG
 * - Keeps standard <=2.5 MB JPG/PNG/WebP/GIF files byte-identical
 */
export async function prepareImageForUpload(
  file: File,
  language: UploadLanguage = 'en'
): Promise<PreparedImageResult> {
  const msgs = UPLOAD_ERRORS[language];
  const mime = inferMimeType(file);
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (mime === 'image/heic' || mime === 'image/heif' || ext === 'heic' || ext === 'heif') {
    throw new Error(msgs.heicUnsupported);
  }

  if (!mime || (!GEMINI_NATIVE_MIMES.has(mime) && mime !== 'image/bmp' && mime !== 'image/avif')) {
    throw new Error(msgs.invalidFormat);
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error(msgs.tooLarge);
  }

  const originalDataUrl = await readAsDataUrl(file, msgs.readFailed);
  const needsConversion = !GEMINI_NATIVE_MIMES.has(mime);
  const needsResize = file.size > OPTIMIZE_THRESHOLD_BYTES;

  if (!needsConversion && !needsResize) {
    // Ensure data URL prefix matches normalized MIME
    const commaIdx = originalDataUrl.indexOf(',');
    const normalizedDataUrl =
      commaIdx !== -1
        ? `data:${mime};base64,${originalDataUrl.slice(commaIdx + 1)}`
        : originalDataUrl;
    return {
      dataUrl: normalizedDataUrl,
      mimeType: mime,
      fileName: file.name,
    };
  }

  // Normalize / downscale via canvas for reliable Gemini upload
  const img = await loadImageElement(originalDataUrl, msgs.decodeFailed);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) {
    throw new Error(msgs.dimensionsFailed);
  }

  const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(msgs.processorFailed);
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Preserve PNG transparency if original was PNG and <= 4MP, otherwise export crisp JPEG
  const outMime = mime === 'image/png' && targetW * targetH <= 2_000_000 ? 'image/png' : 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(outMime, 0.9);

  return {
    dataUrl: compressedDataUrl,
    mimeType: outMime,
    fileName: file.name,
  };
}

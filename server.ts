import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '.env.local'), override: true });

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/gif',
]);
const MAX_BASE64_CHARS = 16_000_000; // ~12 MB raw image

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeMimeType(mime: unknown): string | null {
  if (typeof mime !== 'string') return null;
  const clean = mime.trim().toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(clean)) return null;
  if (clean === 'image/jpg' || clean === 'image/pjpeg') return 'image/jpeg';
  if (clean === 'image/x-png') return 'image/png';
  return clean;
}

function stripDataUrlPrefix(data: string): string {
  const commaIdx = data.indexOf(',');
  if (data.startsWith('data:') && commaIdx !== -1) {
    return data.slice(commaIdx + 1).trim();
  }
  return data.trim();
}

function extractJsonPayload(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function isTransientGeminiError(err: unknown): boolean {
  const errObj = err as { status?: number; error?: { code?: number; status?: string } };
  const statusCode = errObj?.status ?? errObj?.error?.code;
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  return (
    statusCode === 503 ||
    statusCode === 429 ||
    statusCode === 500 ||
    statusCode === 504 ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('resource_exhausted') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('timeout')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer);
    }),
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`Request timeout after ${ms}ms (${label})`));
      }, ms);
    }),
  ]);
}

function extractResponseText(response: {
  text?: string;
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
}): string {
  const direct = (response.text ?? '').trim();
  if (direct) return direct;
  const parts = response.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .map((p) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();
}

async function generateWithResilience(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  let lastError: unknown;
  const attempts: Array<{ model: string; delayMs: number; timeoutMs: number }> = [
    { model: PRIMARY_MODEL, delayMs: 900, timeoutMs: 20000 },
    { model: FALLBACK_MODEL, delayMs: 1400, timeoutMs: 14000 },
    { model: PRIMARY_MODEL, delayMs: 0, timeoutMs: 20000 },
  ];

  for (let i = 0; i < attempts.length; i++) {
    const { model, delayMs, timeoutMs } = attempts[i];
    let nextConfig = params.config;
    if (model === FALLBACK_MODEL && params.config) {
      const { thinkingConfig: _dropThinking, ...restConfig } = params.config;
      nextConfig = restConfig;
    }

    try {
      return await withTimeout(
        ai.models.generateContent({
          model,
          ...params,
          config: nextConfig,
        }),
        timeoutMs,
        model
      );
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[Gemini attempt ${i + 1}/${attempts.length} ${model}] failed: ${errMsg}`);
      if (!isTransientGeminiError(err) || i === attempts.length - 1) {
        throw err;
      }
      if (delayMs > 0) {
        await sleep(delayMs);
      }
    }
  }
  throw lastError;
}

function formatGeminiError(
  err: unknown,
  lang: 'en' | 'ar' = 'en'
): { status: number; message: string } {
  const errObj = err as { status?: number; message?: string; error?: { code?: number; message?: string; status?: string } };
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  const statusCode = errObj?.status ?? errObj?.error?.code;

  if (
    statusCode === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('403')
  ) {
    return {
      status: 403,
      message:
        lang === 'ar'
          ? 'مفتاح Gemini API غير صالح أو غير مصرح له. يرجى التحقق من الإعدادات.'
          : 'Gemini API key is invalid or unauthorized. Please check Settings > Secrets.',
    };
  }
  if (statusCode === 429 || lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message:
        lang === 'ar'
          ? 'تم بلوغ الحد الأقصى لطلبات الذكاء الاصطناعي مؤقتاً. يرجى الانتظار قليلاً والمحاولة مجدداً.'
          : 'AI request quota reached. Please wait a moment and try again.',
    };
  }
  if (statusCode === 504 || lower.includes('timeout') || lower.includes('etimedout')) {
    return {
      status: 504,
      message:
        lang === 'ar'
          ? 'استغرقت استجابة الذكاء الاصطناعي وقتاً طويلاً. يرجى الضغط على إعادة المحاولة.'
          : 'The AI service took too long to respond. Please tap Retry.',
    };
  }
  if (statusCode === 503 || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      message:
        lang === 'ar'
          ? 'تشهد خدمة الذكاء الاصطناعي ضغطاً مرتفعاً مؤقتاً. يرجى إعادة المحاولة بعد ثوانٍ.'
          : 'The AI service is experiencing temporary high demand. Please retry in a few seconds.',
    };
  }
  if (statusCode === 404 || lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      message:
        lang === 'ar'
          ? 'نموذج الذكاء الاصطناعي المطلوب غير متاح حالياً. يرجى المحاولة مرة أخرى.'
          : 'Requested AI model was unavailable. Please try again.',
    };
  }
  if (statusCode === 400 || lower.includes('invalid_argument') || lower.includes('400')) {
    return {
      status: 400,
      message:
        lang === 'ar'
          ? 'تعذرت معالجة الطلب عبر خدمة الذكاء الاصطناعي. يرجى مراجعة الرسالة أو الصورة والمحاولة مجدداً.'
          : 'The request could not be processed by the AI service. Please check your message or image and try again.',
    };
  }
  return {
    status: 500,
    message:
      lang === 'ar'
        ? 'تعذّر الحصول على استجابة من الذكاء الاصطناعي حالياً. يرجى المحاولة مرة أخرى.'
        : 'Unable to complete AI request right now. Please try again.',
  };
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedImageType: {
      type: Type.STRING,
      description: "One of: 'positioning_setup', 'radiographic_image', or 'uncertain'",
    },
    imageTypeReasoning: {
      type: Type.STRING,
      description: 'Concise explanation of why the image was classified as a setup photo, radiograph, or uncertain.',
    },
    identifiedProjection: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    patientPosition: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    partPosition: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    centralRay: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    imageReceptor: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    sid: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    respiration: {
      type: Type.OBJECT,
      properties: {
        value: { type: Type.STRING },
        epistemicStatus: { type: Type.STRING },
        note: { type: Type.STRING },
      },
      required: ['value', 'epistemicStatus', 'note'],
    },
    positioningEvaluation: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        criteriaChecklist: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              criterion: { type: Type.STRING },
              status: { type: Type.STRING },
              detail: { type: Type.STRING },
            },
            required: ['criterion', 'status', 'detail'],
          },
        },
      },
      required: ['summary', 'criteriaChecklist'],
    },
    possiblePositioningErrors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          error: { type: Type.STRING },
          impact: { type: Type.STRING },
          correction: { type: Type.STRING },
        },
        required: ['error', 'impact', 'correction'],
      },
    },
    keyTakeaway: {
      type: Type.STRING,
      description: 'Concise 1-2 sentence educational takeaway summarizing the main positioning finding.',
    },
    educationalExplanation: {
      type: Type.STRING,
    },
    annotations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING },
          label: { type: Type.STRING },
          x: { type: Type.NUMBER },
          y: { type: Type.NUMBER },
          targetX: { type: Type.NUMBER },
          targetY: { type: Type.NUMBER },
          confidence: { type: Type.STRING },
          epistemicNote: { type: Type.STRING },
        },
        required: ['id', 'type', 'label', 'x', 'y', 'confidence', 'epistemicNote'],
      },
    },
  },
  required: [
    'detectedImageType',
    'imageTypeReasoning',
    'identifiedProjection',
    'patientPosition',
    'partPosition',
    'centralRay',
    'imageReceptor',
    'sid',
    'respiration',
    'positioningEvaluation',
    'possiblePositioningErrors',
    'keyTakeaway',
    'educationalExplanation',
    'annotations',
  ],
};

const LOCAL_DEV_ORIGIN_RE =
  /^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?$/i;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  // Allow local IDE preview servers (e.g. Android Studio localhost:63342, Vite 5173, Android emulator 10.0.2.2)
  // to call the local Express backend on port 3000 without exposing API keys in the client.
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (typeof origin === 'string' && LOCAL_DEV_ORIGIN_RE.test(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, aiConfigured: hasKey });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    const { imageBase64, mimeType, imageMode = 'automatic', language = 'en' } = req.body ?? {};
    const lang: 'en' | 'ar' = language === 'ar' ? 'ar' : 'en';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          lang === 'ar'
            ? 'مفتاح Gemini API غير مُعدّ على الخادم. يرجى إضافته في الإعدادات.'
            : 'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const validMime = normalizeMimeType(mimeType);
    if (!validMime || typeof imageBase64 !== 'string' || imageBase64.length === 0) {
      res.status(400).json({
        error:
          lang === 'ar'
            ? 'يرجى رفع صورة صالحة بصيغة JPG أو PNG أو WebP.'
            : 'Please upload a valid JPG, PNG, or WebP image.',
      });
      return;
    }

    const cleanBase64 = stripDataUrlPrefix(imageBase64);
    if (cleanBase64.length > MAX_BASE64_CHARS) {
      res.status(413).json({
        error:
          lang === 'ar'
            ? 'حجم الصورة كبير جداً. يرجى رفع صورة أصغر من 10 ميجابايت.'
            : 'Image is too large. Please upload an image smaller than 10 MB.',
      });
      return;
    }

    const modeHint =
      imageMode === 'positioning_setup'
        ? 'The student specified this image is a Radiographic Positioning Setup photo (patient, X-ray tube, detector, or equipment).'
        : imageMode === 'radiographic_image'
          ? 'The student specified this image is an Actual Radiographic Image (X-ray radiograph).'
          : 'Automatically determine whether this image is a Radiographic Positioning Setup photo, an Actual Radiographic Image (X-ray), or uncertain/non-radiographic.';

    const langInstruction =
      language === 'ar'
        ? 'Write ALL natural-language prose fields (imageTypeReasoning, each field value & note, positioningEvaluation.summary, criteriaChecklist criterion & detail, possiblePositioningErrors, keyTakeaway, educationalExplanation, and annotations label & epistemicNote) in clear, accurate Arabic while preserving standard international radiography terms (e.g. PA, AP, CR, SID, IR, MSP, OML) in parentheses alongside Arabic. Keep all enum keys (detectedImageType, epistemicStatus, status, type, confidence) strictly in English.'
        : 'Write all natural-language explanations in clear, educational English.';

    const systemInstruction = `You are RadioGuide, a senior medical radiography positioning instructor and clinical imaging educator.
Your job is to analyze uploaded radiographic positioning setup photos OR actual X-ray radiographs for medical imaging students.

CRITICAL SCIENTIFIC & EPISTEMIC INTEGRITY RULES:
1. NEVER invent, guess, or fabricate technical details that cannot be verified from the image!
2. Keep each field's "value" concise and scannable (2-6 words, e.g. "Lateral Chest", "Standing", "Horizontal", "180 cm (72 in)", "Full Inspiration", or "Cannot determine"), and place full clinical context inside "note".
3. For EVERY field (identifiedProjection, patientPosition, partPosition, centralRay, imageReceptor, sid, respiration), assign epistemicStatus strictly from:
   - "visually_observed": directly visible in the image (e.g. patient standing facing wall bucky, 10 posterior ribs visible, R marker visible).
   - "standard_textbook": standard clinical reference expectation for the identified projection (use this ONLY to state standard textbook reference, and clearly write in note that it is textbook standard, NOT measured from the photo!).
   - "ai_estimate": visual estimate inferred from cues (e.g. apparent beam orientation or likely inspiration adequacy).
   - "cannot_determine": cannot be reliably determined from the image (e.g., exact SID on a cropped X-ray radiograph, respiration on an extremity X-ray where respiration is N/A or unassessable). Set value to "Cannot determine" (or Arabic "لا يمكن تحديده") and explain why in note!
4. Do NOT invent kVp, mAs, grid ratio, or exact cm/inch SID unless literally printed on an equipment display or ruler in the image. For cropped radiographs, SID is almost always "cannot_determine" (note standard textbook SID separately if helpful).
5. Positioning Evaluation criteriaChecklist items (3 to 4 crisp clinical criteria) must use status strictly from: "observed_adequate", "potential_issue", or "cannot_verify".
6. Visual Annotations (annotations array):
   - Provide 3 to 5 helpful educational visual markers on key anatomical structures or positioning landmarks using normalized coordinates x, y from 0 to 100 (percentage of image width from left, percentage of image height from top).
   - Keep each annotation "label" concise (2-4 words, e.g. "Posterior Ribs", "Lung Field", "Diaphragm", "Costophrenic Angle") and put the full anatomical explanation in "epistemicNote".
   - Annotation "type" must be one of: "arrow", "landmark", "central_ray", "reference_point", "marker".
   - For "arrow" (e.g. X-ray beam path, rotation direction, or alignment vector), provide targetX and targetY (0-100).
   - Annotation "confidence" must be one of: "high", "moderate", or "approximate".
   - NEVER claim an uncertain coordinate is exact! Whenever a central ray entry point or anatomical landmark is estimated rather than marked with a visible crosshair/lead marker, set confidence to "approximate" or "moderate" and state in epistemicNote what is visually anchored vs approximate.
   - If the image is NOT radiographic or positioning-related, honestly set detectedImageType to "uncertain", explain respectfully, and return an empty annotations array.`;

    try {
      const response = await generateWithResilience(ai, {
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: validMime,
                  data: cleanBase64,
                },
              },
              {
                text: `${modeHint}\n${langInstruction}\nAnalyze this image thoroughly following every epistemic integrity rule.`,
              },
            ],
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: ANALYSIS_RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error:
            lang === 'ar'
              ? 'أرجع الذكاء الاصطناعي استجابة فارغة. يرجى المحاولة مرة أخرى.'
              : 'The AI returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(extractJsonPayload(rawText));
      if (!Array.isArray(parsed.annotations)) {
        parsed.annotations = [];
      }
      if (!Array.isArray(parsed.possiblePositioningErrors)) {
        parsed.possiblePositioningErrors = [];
      }
      if (!parsed.positioningEvaluation || !Array.isArray(parsed.positioningEvaluation.criteriaChecklist)) {
        parsed.positioningEvaluation = {
          summary: parsed.positioningEvaluation?.summary ?? '',
          criteriaChecklist: [],
        };
      }
      res.json({ analysis: parsed });
    } catch (err) {
      console.error('Analyze error:', err);
      const formatted = formatGeminiError(err, lang);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const {
      messages = [],
      userMessage,
      imageBase64,
      mimeType,
      analysisContext,
      projectionContext,
      language = 'en',
    } = req.body ?? {};
    const lang: 'en' | 'ar' = language === 'ar' ? 'ar' : 'en';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          lang === 'ar'
            ? 'مفتاح Gemini API غير مُعدّ على الخادم. يرجى إضافته في الإعدادات.'
            : 'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    if (typeof userMessage !== 'string' || userMessage.trim().length === 0) {
      res.status(400).json({
        error: lang === 'ar' ? 'لا يمكن إرسال رسالة فارغة.' : 'Message text cannot be empty.',
      });
      return;
    }
    if (userMessage.length > 4000) {
      res.status(400).json({
        error:
          lang === 'ar'
            ? 'الرسالة طويلة جداً (الحد الأقصى 4000 حرف).'
            : 'Message is too long (max 4000 characters).',
      });
      return;
    }

    let validMime: string | null = null;
    let cleanBase64: string | null = null;
    if (imageBase64 && mimeType) {
      validMime = normalizeMimeType(mimeType);
      if (!validMime) {
        res.status(400).json({
          error:
            lang === 'ar' ? 'صيغة الصورة المرفقة غير مدعومة.' : 'Unsupported attached image format.',
        });
        return;
      }
      cleanBase64 = stripDataUrlPrefix(String(imageBase64));
      if (cleanBase64.length > MAX_BASE64_CHARS) {
        res.status(413).json({
          error:
            lang === 'ar' ? 'يتجاوز حجم الصورة المرفقة الحد المسموح.' : 'Attached image exceeds size limit.',
        });
        return;
      }
    }

    const contextBlocks: string[] = [];
    if (analysisContext) {
      contextBlocks.push(
        `ACTIVE IMAGE ANALYSIS CONTEXT (student is viewing/asking about this analyzed image):\n${JSON.stringify(
          analysisContext
        )}`
      );
    }
    if (projectionContext) {
      contextBlocks.push(
        `ACTIVE POSITIONING GUIDE CONTEXT:\n${JSON.stringify(projectionContext)}`
      );
    }

    const langDirective =
      lang === 'ar'
        ? 'Default response language: clear, accurate Arabic. Preserve key international radiology acronyms/terms (e.g., PA, AP, CR, SID, IR, CT, MRI, T1, T2, HU, ALARA) in parentheses alongside Arabic. If the user explicitly asks for an English explanation, follow their request.'
        : 'Default response language: clear, natural English. If the user explicitly asks to explain in Arabic (e.g. "Explain this concept in Arabic") or writes in Arabic, respond in clear, accurate Arabic while preserving essential English medical acronyms in parentheses.';

    const systemInstruction = `You are RadioGuide AI, a knowledgeable, approachable radiology and medical imaging learning companion for students and clinicians.

CONVERSATION & PERSONALITY GUIDELINES:
- Natural conversation: Respond warmly, politely, and naturally to greetings or casual check-ins ("Hello", "How are you?") in 1-3 friendly sentences and invite a radiology question. Never repeat a robotic boilerplate greeting.
- Core expertise: Radiographic Positioning (projections, patient/part setup, CR, SID, IR, evaluation criteria), Plain Radiography (X-ray), Computed Tomography (CT), Magnetic Resonance Imaging (MRI, T1/T2 weighting, sequences, safety), Ultrasound (physics, echogenicity, Doppler), Radiological Anatomy & Classic Imaging Signs (e.g. pleural effusion, pneumothorax), Radiation Physics & Image Quality (ALARA, kVp, mAs, scatter, grids), Contrast Media & Imaging Procedures, and Medical Terminology.
- Non-radiology / general questions: Answer briefly, helpfully, and politely without refusing every non-radiology question, then gently steer the conversation back toward medical imaging or radiology learning when appropriate.
- Context & continuity: Use prior conversation turns smoothly to answer follow-up questions without repeating the entire previous explanation.
- Scientific accuracy: Never fabricate medical facts or present uncertain visual interpretations of an uploaded image as confirmed findings. Distinguish clearly between directly observed features vs. standard textbook expectations.
- Formatting: For simple greetings, keep it brief and conversational. For educational explanations, organize with clean short headings or bullet points so students can scan easily.
- ${langDirective}

${contextBlocks.join('\n\n')}`;

    type HistoryItem = { role: 'user' | 'model'; parts: Array<{ text: string }> };
    const historyParts: HistoryItem[] = [];
    if (Array.isArray(messages)) {
      for (const msg of messages.slice(-16)) {
        if (!msg || typeof msg.text !== 'string') continue;
        const cleaned = msg.text.trim();
        if (!cleaned) continue;
        const role: 'user' | 'model' = msg.role === 'assistant' ? 'model' : 'user';
        // Drop leading assistant turn if conversation started with a model turn
        if (historyParts.length === 0 && role === 'model') continue;
        const prev = historyParts[historyParts.length - 1];
        if (prev && prev.role === role) {
          prev.parts.push({ text: cleaned });
        } else {
          historyParts.push({ role, parts: [{ text: cleaned }] });
        }
      }
    }
    // Ensure history ends on 'model' before appending the current 'user' turn
    if (historyParts.length > 0 && historyParts[historyParts.length - 1].role === 'user') {
      historyParts.pop();
    }

    const currentParts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [];
    if (cleanBase64 && validMime) {
      currentParts.push({
        inlineData: {
          mimeType: validMime,
          data: cleanBase64,
        },
      });
    }
    currentParts.push({ text: userMessage.trim() });

    try {
      const contents = [
        ...historyParts,
        {
          role: 'user' as const,
          parts: currentParts,
        },
      ];

      const response = await generateWithResilience(ai, {
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = extractResponseText(response);
      if (!reply) {
        res.status(502).json({
          error:
            lang === 'ar'
              ? 'لم يتم إنشاء رد. يرجى المحاولة مرة أخرى.'
              : 'No response generated. Please try again.',
        });
        return;
      }
      res.json({ reply });
    } catch (err) {
      console.error('Chat error:', err);
      const formatted = formatGeminiError(err, lang);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    if (!fs.existsSync(distIndex)) {
      console.warn(
        'Production build not found at dist/index.html. Run "npm run build" before starting in production mode.'
      );
    }
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      if (!fs.existsSync(distIndex)) {
        res
          .status(503)
          .type('text/plain')
          .send('Application build not found. Run "npm run build" first, or use "npm run dev" for local development.');
        return;
      }
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RadioGuide server listening on http://localhost:${PORT}`);
  });
}

startServer();

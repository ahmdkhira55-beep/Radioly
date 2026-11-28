import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart2,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  FileDown,
  HelpCircle,
  Info,
  Lightbulb,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  Ruler,
  ScanEye,
  ShieldAlert,
  Sparkles,
  Upload,
  User,
  Wind,
} from 'lucide-react';
import {
  AnalysisField,
  ImageAnalysisRecord,
  StructuredImageAnalysis,
  UploadedImageMode,
} from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';
import { AppLanguage } from '../i18n/translations';
import { postApiJson } from '../utils/api';
import { prepareImageForUpload } from '../utils/imageUpload';
import { AnnotatedImageViewer, getAnnotationColor } from './AnnotatedImageViewer';
import { EpistemicIndicator } from './EpistemicIndicator';

interface ImageAnalysisViewProps {
  activeRecord: ImageAnalysisRecord | null;
  onAnalysisComplete: (
    record: Omit<ImageAnalysisRecord, 'id' | 'userId' | 'createdAt'>
  ) => Promise<{ record: ImageAnalysisRecord; isDuplicate: boolean }>;
  onAskAiWithAnalysis: (record: {
    imageDataUrl: string;
    mimeType: string;
    analysis: StructuredImageAnalysis;
  }) => void;
  onBack: () => void;
}

type ViewerTab = 'structures' | 'anatomy' | 'evaluation';
type TechFactorKey = 'patient' | 'part' | 'cr' | 'sid' | 'respiration';

export const ImageAnalysisView: React.FC<ImageAnalysisViewProps> = ({
  activeRecord,
  onAnalysisComplete,
  onAskAiWithAnalysis,
  onBack,
}) => {
  const { t, language, isRtl } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string>(
    activeRecord?.imageDataUrl ?? ''
  );
  const [mimeType, setMimeType] = useState<string>(activeRecord?.mimeType ?? '');
  const [fileName, setFileName] = useState<string>(activeRecord?.title ?? '');
  const [imageMode, setImageMode] = useState<UploadedImageMode>(
    activeRecord?.requestedMode ?? 'automatic'
  );
  const [analysis, setAnalysis] = useState<StructuredImageAnalysis | null>(
    activeRecord?.analysis ?? null
  );
  const [analysisLanguage, setAnalysisLanguage] = useState<AppLanguage | null>(
    activeRecord ? activeRecord.language ?? language : null
  );
  const [analysisTimestamp, setAnalysisTimestamp] = useState<string | null>(
    activeRecord?.createdAt ?? null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(Boolean(activeRecord));
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [duplicateNotice, setDuplicateNotice] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(
    activeRecord?.analysis?.annotations?.[0]?.id ?? null
  );
  const [activeTab, setActiveTab] = useState<ViewerTab>('structures');
  const [selectedTechFactor, setSelectedTechFactor] =
    useState<TechFactorKey | null>(null);
  const [expandedCriterionIdx, setExpandedCriterionIdx] = useState<number | null>(
    null
  );
  const [isTakeawayExpanded, setIsTakeawayExpanded] = useState(false);

  const imageModes: Array<{ id: UploadedImageMode; label: string }> = [
    { id: 'automatic', label: t.analysis.modeAutomatic },
    { id: 'positioning_setup', label: t.analysis.modeSetup },
    { id: 'radiographic_image', label: t.analysis.modeRadiograph },
  ];

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    try {
      const prepared = await prepareImageForUpload(file, language);
      setImageDataUrl(prepared.dataUrl);
      setMimeType(prepared.mimeType);
      setFileName(prepared.fileName);
      setAnalysis(null);
      setAnalysisLanguage(null);
      setAnalysisTimestamp(null);
      setSelectedAnnotationId(null);
      setSelectedTechFactor(null);
      setExpandedCriterionIdx(null);
      setIsTakeawayExpanded(false);
      setIsSaved(false);
      setDuplicateNotice(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.analysis.fileReadError
      );
    }
  };

  const handleAnalyze = async () => {
    if (!imageDataUrl || !mimeType) return;
    setIsLoading(true);
    setErrorMsg(null);
    setDuplicateNotice(false);

    try {
      const response = await postApiJson(
        '/api/analyze',
        {
          imageBase64: imageDataUrl,
          mimeType,
          imageMode,
          language,
        },
        language
      );

      let payload: { analysis?: StructuredImageAnalysis; error?: string } = {};
      try {
        payload = await response.json();
      } catch {
        throw new Error(
          response.status >= 500
            ? t.analysis.serverError
            : t.analysis.invalidResponse
        );
      }

      if (!response.ok) {
        throw new Error(payload?.error || t.analysis.genericError);
      }
      if (!payload?.analysis) {
        throw new Error(t.analysis.incompleteResponse);
      }

      setAnalysis(payload.analysis);
      setAnalysisLanguage(language);
      setAnalysisTimestamp(new Date().toISOString());
      setSelectedAnnotationId(payload.analysis.annotations?.[0]?.id ?? null);
      setActiveTab('structures');
      setSelectedTechFactor(null);
      setExpandedCriterionIdx(null);
      setIsTakeawayExpanded(false);
      setIsSaved(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.analysis.genericError
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!analysis || !imageDataUrl || isSaved || isSaving) return;
    setIsSaving(true);
    setErrorMsg(null);
    setDuplicateNotice(false);

    try {
      const projectionTitle = analysis.identifiedProjection?.value?.trim();
      const examinationName = projectionTitle || fileName || t.analysis.title;
      const result = await onAnalysisComplete({
        title: examinationName,
        examinationName,
        language: analysisLanguage ?? language,
        requestedMode: imageMode,
        imageDataUrl,
        mimeType,
        analysis,
      });
      setIsSaved(true);
      setAnalysisTimestamp(result.record.createdAt);
      if (result.isDuplicate) {
        setDuplicateNotice(true);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.analysis.storageErrorTitle
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPdf = async () => {
    if (!analysis || !imageDataUrl || isExportingPdf) return;
    setIsExportingPdf(true);
    setErrorMsg(null);
    try {
      const reportLang = analysisLanguage ?? language;
      const examTitle =
        (isSaved ? activeRecord?.examinationName?.trim() : undefined) ||
        analysis.identifiedProjection?.value?.trim() ||
        fileName ||
        t.analysis.title;
      const { exportAnalysisPdfReport } = await import('../utils/pdfReport');
      await exportAnalysisPdfReport({
        title: examTitle,
        examinationName: examTitle,
        imageDataUrl,
        analysis,
        createdAt: analysisTimestamp ?? activeRecord?.createdAt ?? new Date().toISOString(),
        language: reportLang,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.analysis.pdfError);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleReset = () => {
    setImageDataUrl('');
    setMimeType('');
    setFileName('');
    setAnalysis(null);
    setAnalysisLanguage(null);
    setAnalysisTimestamp(null);
    setSelectedAnnotationId(null);
    setSelectedTechFactor(null);
    setExpandedCriterionIdx(null);
    setIsTakeawayExpanded(false);
    setErrorMsg(null);
    setIsSaved(false);
    setDuplicateNotice(false);
  };

  const detectedTypeLabel =
    analysis?.detectedImageType === 'positioning_setup'
      ? t.analysis.detectedSetup
      : analysis?.detectedImageType === 'radiographic_image'
        ? t.analysis.detectedRadiograph
        : t.analysis.detectedUncertain;

  const hasLanguageMismatch =
    Boolean(analysis) &&
    analysisLanguage !== null &&
    analysisLanguage !== language;

  const qualitySummary = useMemo(() => {
    if (!analysis) {
      return {
        label: t.analysis.qualityLimited,
        textClass: 'text-[#64748B]',
        Icon: HelpCircle,
      };
    }
    if (analysis.detectedImageType === 'uncertain') {
      return {
        label: t.analysis.qualityUncertain,
        textClass: 'text-amber-700',
        Icon: AlertTriangle,
      };
    }
    const items = analysis.positioningEvaluation.criteriaChecklist;
    const hasIssue =
      items.some((c) => c.status === 'potential_issue') ||
      analysis.possiblePositioningErrors.length > 0;
    const adequateCount = items.filter(
      (c) => c.status === 'observed_adequate'
    ).length;

    if (hasIssue) {
      return {
        label: t.analysis.qualityNeedsReview,
        textClass: 'text-amber-700',
        Icon: AlertTriangle,
      };
    }
    if (
      adequateCount >= 2 ||
      (items.length > 0 && adequateCount === items.length)
    ) {
      return {
        label: t.analysis.qualityGood,
        textClass: 'text-[#0F8C7D]',
        Icon: CheckCircle2,
      };
    }
    return {
      label: t.analysis.qualityLimited,
      textClass: 'text-[#4B72D6]',
      Icon: Info,
    };
  }, [analysis, t]);

  const technicalStripItems: Array<{
    key: TechFactorKey;
    label: string;
    field: AnalysisField;
    Icon: React.ComponentType<{ className?: string }>;
  }> = useMemo(() => {
    if (!analysis) return [];
    const fallbackRespiration: AnalysisField = analysis.respiration ?? {
      value: t.analysis.respirationUnavailable,
      epistemicStatus: 'cannot_determine',
      note: analysis.imageReceptor.note,
    };
    return [
      {
        key: 'patient',
        label: t.analysis.factorPatient,
        field: analysis.patientPosition,
        Icon: User,
      },
      {
        key: 'part',
        label: t.analysis.factorPart,
        field: analysis.partPosition,
        Icon: Compass,
      },
      {
        key: 'cr',
        label: t.analysis.factorCr,
        field: analysis.centralRay,
        Icon: ScanEye,
      },
      {
        key: 'sid',
        label: t.analysis.factorSid,
        field: analysis.sid,
        Icon: Ruler,
      },
      {
        key: 'respiration',
        label: t.analysis.factorRespiration,
        field: fallbackRespiration,
        Icon: Wind,
      },
    ];
  }, [analysis, t]);

  const activeTechFactorItem =
    technicalStripItems.find((item) => item.key === selectedTechFactor) ?? null;

  const selectedAnnotation =
    analysis?.annotations.find((a) => a.id === selectedAnnotationId) ?? null;
  const selectedAnnotationIdx =
    analysis?.annotations.findIndex((a) => a.id === selectedAnnotationId) ?? -1;

  const getConfidenceLabel = (
    confidence: 'high' | 'moderate' | 'approximate'
  ) => {
    if (confidence === 'high') return t.annotations.confidenceHigh;
    if (confidence === 'moderate') return t.annotations.confidenceModerate;
    return t.annotations.confidenceApproximate;
  };

  const conciseTakeaway = useMemo(() => {
    if (!analysis) return '';
    if (analysis.keyTakeaway?.trim()) return analysis.keyTakeaway.trim();
    const firstParagraph = analysis.educationalExplanation.split('\n')[0] ?? '';
    return firstParagraph.length > 180
      ? `${firstParagraph.slice(0, 177).trim()}...`
      : firstParagraph;
  }, [analysis]);

  const QualityIcon = qualitySummary.Icon;

  return (
    <div className="space-y-5">
      {/* Page Sub-Header (Consistent with Explorer & AI Chat) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#101D30] hover:bg-slate-50 transition-colors shrink-0"
            aria-label={t.common.backToHome}
          >
            <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#101D30] truncate">
              {t.analysis.title}
            </h1>
            <p className="text-xs text-[#64748B] truncate">
              {t.analysis.subtitle}
            </p>
          </div>
        </div>

        {imageDataUrl && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#101D30] hover:bg-slate-50 transition-colors min-h-[40px] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#20B8A6]" />
            <span>{t.analysis.newImage}</span>
          </button>
        )}
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-red-900">
              {t.analysis.errorTitle}
            </p>
            <p className="text-xs text-red-800 leading-relaxed" dir="auto">
              {errorMsg}
            </p>
          </div>
        </div>
      )}

      {/* STATE 1: Direct X-Ray / Positioning Upload Area */}
      {!imageDataUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleFile(dropped);
          }}
          className={`rounded-2xl bg-white border-2 border-dashed p-8 sm:p-14 text-center transition-colors shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)] ${
            isDragging
              ? 'border-[#20B8A6] bg-[#E8F8F5]/40'
              : 'border-slate-300/90 hover:border-[#6389E8]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) void handleFile(selected);
              e.target.value = '';
            }}
          />

          <div className="w-14 h-14 rounded-2xl bg-[#EEF3FD] text-[#6389E8] flex items-center justify-center mx-auto mb-4">
            <Upload className="w-6 h-6" />
          </div>

          <h2 className="text-base sm:text-lg font-bold text-[#101D30]">
            {t.analysis.uploadTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto mt-1.5 leading-relaxed">
            {t.analysis.uploadSubtitle}
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#101D30] text-white text-sm font-semibold hover:bg-[#192c47] active:scale-[0.99] transition-all min-h-[46px]"
          >
            <ScanEye className="w-4 h-4 text-[#20B8A6]" />
            <span>{t.analysis.selectImageBtn}</span>
          </button>
        </div>
      ) : !analysis ? (
        /* STATE 2: Uploaded Image Preview & Analyze Action */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <AnnotatedImageViewer
              imageDataUrl={imageDataUrl}
              annotations={[]}
              alt={fileName || t.analysis.title}
              showControlsOnly
            />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#101D30]">
                  {t.analysis.imageTypeLabel}
                </label>
                {fileName && (
                  <span
                    dir="ltr"
                    className="text-[11px] text-[#64748B] truncate max-w-[180px]"
                  >
                    {fileName}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-1.5 bg-[#F5F8FC] p-1.5 rounded-xl border border-slate-200/70">
                {imageModes.map((mode) => {
                  const active = imageMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => setImageMode(mode.id)}
                      className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all text-start min-h-[42px] ${
                        active
                          ? 'bg-white text-[#101D30] border border-[#20B8A6]/50 shadow-sm'
                          : 'text-[#64748B] hover:text-[#101D30] border border-transparent'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleAnalyze}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#101D30] text-white text-sm font-semibold hover:bg-[#192c47] disabled:opacity-60 active:scale-[0.99] transition-all min-h-[46px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#20B8A6]" />
                    <span>{t.analysis.analyzingBtn}</span>
                  </>
                ) : (
                  <>
                    <ScanEye className="w-4 h-4 text-[#20B8A6]" />
                    <span>{t.analysis.analyzeBtn}</span>
                  </>
                )}
              </button>
            </div>

            {isLoading ? (
              <div className="rounded-2xl bg-white border border-slate-200/80 p-6 text-center space-y-2">
                <Loader2 className="w-7 h-7 animate-spin text-[#20B8A6] mx-auto" />
                <p className="text-sm font-semibold text-[#101D30]">
                  {t.analysis.loadingTitle}
                </p>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t.analysis.loadingDesc}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-1.5">
                <p className="text-sm font-semibold text-[#101D30]">
                  {t.analysis.readyTitle}
                </p>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t.analysis.readyDesc}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* STATE 3: Unified Clinical Analysis Results Workspace */
        <>
          {hasLanguageMismatch && (
            <div className="rounded-2xl bg-[#EEF3FD] border border-[#6389E8]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#101D30]">
                {t.analysis.languageMismatchHint}
              </span>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleAnalyze}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101D30] text-white text-xs font-semibold hover:bg-[#192c47] transition-colors min-h-[36px]"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#20B8A6] ${
                    isLoading ? 'animate-spin' : ''
                  }`}
                />
                <span>{t.analysis.reanalyzeInLangBtn}</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN: Annotated Viewer + Structures / Anatomy / Evaluation Tabs */}
            <div className="lg:col-span-6 space-y-4">
              <AnnotatedImageViewer
                imageDataUrl={imageDataUrl}
                annotations={analysis.annotations}
                alt={analysis.identifiedProjection.value}
                selectedId={selectedAnnotationId}
                onSelectAnnotation={(id) => {
                  setSelectedAnnotationId(id);
                  if (id) setActiveTab('structures');
                }}
              />

              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-3.5 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
                <div
                  role="tablist"
                  className="grid grid-cols-3 gap-1 bg-[#F5F8FC] p-1 rounded-xl border border-slate-200/70"
                >
                  {(
                    [
                      { id: 'structures', label: t.analysis.tabKeyStructures },
                      { id: 'anatomy', label: t.analysis.tabAnatomy },
                      {
                        id: 'evaluation',
                        label: t.analysis.tabImageEvaluation,
                      },
                    ] as Array<{ id: ViewerTab; label: string }>
                  ).map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors truncate min-h-[36px] ${
                          active
                            ? 'bg-[#101D30] text-white'
                            : 'text-[#64748B] hover:text-[#101D30]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab 1: Interactive Key Structures */}
                {activeTab === 'structures' && (
                  <div className="space-y-3">
                    {analysis.annotations.length === 0 ? (
                      <p className="text-xs text-[#64748B] px-1 py-2">
                        {t.analysis.noStructuresYet}
                      </p>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {analysis.annotations.map((ann, idx) => {
                            const color = getAnnotationColor(idx);
                            const active = ann.id === selectedAnnotationId;
                            return (
                              <button
                                key={ann.id}
                                type="button"
                                onClick={() => setSelectedAnnotationId(ann.id)}
                                aria-pressed={active}
                                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all min-h-[38px] border ${
                                  active
                                    ? 'bg-[#E8F8F5] text-[#101D30] border-[#20B8A6] ring-2 ring-[#20B8A6]/30 shadow-sm'
                                    : 'bg-[#F5F8FC] text-[#101D30] border-slate-200/80 hover:border-slate-300'
                                }`}
                              >
                                <span
                                  className="w-5 h-5 rounded-full text-[11px] font-bold text-white flex items-center justify-center shrink-0 tabular-nums"
                                  style={{ backgroundColor: color }}
                                >
                                  {idx + 1}
                                </span>
                                <span
                                  className="truncate max-w-[165px]"
                                  dir="auto"
                                >
                                  {ann.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {selectedAnnotation ? (
                          <div className="rounded-xl bg-[#E8F8F5]/40 border border-[#20B8A6]/55 p-3.5 space-y-1.5 transition-colors">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {selectedAnnotationIdx >= 0 && (
                                  <span
                                    className="w-5 h-5 rounded-full text-[11px] font-bold text-white flex items-center justify-center shrink-0 tabular-nums"
                                    style={{
                                      backgroundColor: getAnnotationColor(
                                        selectedAnnotationIdx
                                      ),
                                    }}
                                  >
                                    {selectedAnnotationIdx + 1}
                                  </span>
                                )}
                                <span
                                  className="text-xs font-bold text-[#101D30] truncate"
                                  dir="auto"
                                >
                                  {selectedAnnotation.label}
                                </span>
                              </div>
                              <span className="text-[11px] font-semibold text-[#0F8C7D] shrink-0">
                                {t.annotations.confidenceLabel}:{' '}
                                {getConfidenceLabel(
                                  selectedAnnotation.confidence
                                )}
                              </span>
                            </div>
                            <p
                              className="text-xs text-slate-700 leading-relaxed flex items-start gap-2"
                              dir="auto"
                            >
                              <Info className="w-3.5 h-3.5 text-[#6389E8] shrink-0 mt-0.5" />
                              <span>{selectedAnnotation.epistemicNote}</span>
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-[#64748B] px-1">
                            {t.annotations.selectMarkerHint}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Tab 2: Anatomy & Image Receptor */}
                {activeTab === 'anatomy' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl bg-[#F5F8FC] border border-slate-200/70 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#101D30]">
                          {t.analysis.secPartPos}
                        </span>
                        <EpistemicIndicator
                          status={analysis.partPosition.epistemicStatus}
                          theme="light"
                        />
                      </div>
                      <p className="text-[#101D30] font-medium" dir="auto">
                        {analysis.partPosition.value}
                      </p>
                      <p className="text-[#64748B] leading-relaxed" dir="auto">
                        {analysis.partPosition.note}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F5F8FC] border border-slate-200/70 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#101D30]">
                          {t.analysis.secImageReceptor}
                        </span>
                        <EpistemicIndicator
                          status={analysis.imageReceptor.epistemicStatus}
                          theme="light"
                        />
                      </div>
                      <p className="text-[#101D30] font-medium" dir="auto">
                        {analysis.imageReceptor.value}
                      </p>
                      <p className="text-[#64748B] leading-relaxed" dir="auto">
                        {analysis.imageReceptor.note}
                      </p>
                    </div>
                  </div>
                )}

                {/* Tab 3: Image Evaluation Summary */}
                {activeTab === 'evaluation' && (
                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl bg-[#F5F8FC] border border-slate-200/70 p-3.5 space-y-1.5">
                      <span className="text-[11px] font-semibold text-[#0F8C7D]">
                        {detectedTypeLabel}
                      </span>
                      <p className="text-slate-700 leading-relaxed" dir="auto">
                        {analysis.imageTypeReasoning}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F5F8FC] border border-slate-200/70 p-3.5 space-y-1.5">
                      <span className="font-semibold text-[#101D30] block">
                        {t.analysis.secEvaluation}
                      </span>
                      <p className="text-slate-700 leading-relaxed" dir="auto">
                        {analysis.positioningEvaluation.summary}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Clinical Analysis Stack */}
            <div className="lg:col-span-6 space-y-4">
              {/* 1. Projection Identified Focal Card (Matches HomeView Deep Navy Motif) */}
              <div className="rounded-2xl bg-[#101D30] text-white p-5 flex items-start justify-between gap-4 shadow-[0_12px_28px_-12px_rgba(16,29,48,0.35)]">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#20B8A6]">
                      {t.analysis.projectionIdentified}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <EpistemicIndicator
                      status={analysis.identifiedProjection.epistemicStatus}
                      theme="dark"
                    />
                  </div>

                  <h2
                    className="text-xl sm:text-2xl font-bold text-white leading-tight pt-0.5 [text-wrap:balance]"
                    dir="auto"
                  >
                    {analysis.identifiedProjection.value}
                  </h2>
                  <p
                    className="text-xs text-slate-300 leading-relaxed"
                    dir="auto"
                  >
                    {analysis.identifiedProjection.note}
                  </p>
                </div>

                <div
                  className={`w-11 h-11 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    analysis.detectedImageType === 'uncertain' ||
                    analysis.identifiedProjection.epistemicStatus ===
                      'cannot_determine'
                      ? 'border-amber-400/60 bg-amber-500/10 text-amber-300'
                      : 'border-[#20B8A6] bg-[#20B8A6]/15 text-[#20B8A6]'
                  }`}
                >
                  {analysis.detectedImageType === 'uncertain' ||
                  analysis.identifiedProjection.epistemicStatus ===
                    'cannot_determine' ? (
                    <HelpCircle className="w-5 h-5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>
              </div>

              {/* 2. 5-Column Technical Positioning Strip */}
              <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
                <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                  {technicalStripItems.map(({ key, label, field, Icon }) => {
                    const isSelected = selectedTechFactor === key;
                    const statusColor =
                      field.epistemicStatus === 'visually_observed'
                        ? 'text-[#0F8C7D]'
                        : field.epistemicStatus === 'standard_textbook'
                          ? 'text-[#4B72D6]'
                          : field.epistemicStatus === 'ai_estimate'
                            ? 'text-amber-600'
                            : 'text-slate-400';

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setSelectedTechFactor((prev) =>
                            prev === key ? null : key
                          )
                        }
                        className={`p-3.5 flex flex-col items-center text-center gap-1.5 transition-colors min-h-[92px] ${
                          isSelected
                            ? 'bg-[#E8F8F5]/75'
                            : 'hover:bg-[#F5F8FC]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${statusColor}`} />
                        <span className="text-[11px] font-medium text-[#64748B] leading-tight">
                          {label}
                        </span>
                        <span
                          className="text-xs font-bold text-[#101D30] leading-snug line-clamp-2"
                          dir="auto"
                        >
                          {field.value}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeTechFactorItem ? (
                  <div className="px-4 py-3 bg-[#F5F8FC] border-t border-slate-200/70 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#101D30]">
                        {activeTechFactorItem.label}
                      </span>
                      <EpistemicIndicator
                        status={activeTechFactorItem.field.epistemicStatus}
                        theme="light"
                      />
                    </div>
                    <p
                      className="text-xs text-slate-700 leading-relaxed"
                      dir="auto"
                    >
                      {activeTechFactorItem.field.note}
                    </p>
                  </div>
                ) : (
                  <div className="px-4 py-2 bg-[#F5F8FC]/70 border-t border-slate-100 text-[11px] text-[#64748B] text-center">
                    {t.analysis.clickFactorHint}
                  </div>
                )}
              </div>

              {/* 3. Image Quality Assessment Card */}
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-3.5 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-[#20B8A6]" />
                    <h3 className="text-sm sm:text-base font-bold text-[#101D30]">
                      {t.analysis.imageQualityTitle}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${qualitySummary.textClass}`}
                  >
                    <QualityIcon className="w-4 h-4 shrink-0" />
                    <span>{qualitySummary.label}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {analysis.positioningEvaluation.criteriaChecklist.map(
                    (item, idx) => {
                      const isOpen = expandedCriterionIdx === idx;
                      const Icon =
                        item.status === 'observed_adequate'
                          ? CheckCircle2
                          : item.status === 'potential_issue'
                            ? AlertTriangle
                            : HelpCircle;
                      const iconColor =
                        item.status === 'observed_adequate'
                          ? 'text-[#0F8C7D]'
                          : item.status === 'potential_issue'
                            ? 'text-amber-600'
                            : 'text-slate-400';

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setExpandedCriterionIdx((prev) =>
                              prev === idx ? null : idx
                            )
                          }
                          className={`text-start rounded-xl px-3 py-2.5 transition-colors border ${
                            isOpen
                              ? 'bg-[#E8F8F5]/65 border-[#20B8A6]/50'
                              : 'bg-[#F5F8FC] border-slate-200/70 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                            <span
                              className="text-xs font-semibold text-[#101D30] leading-snug"
                              dir="auto"
                            >
                              {item.criterion}
                            </span>
                          </div>
                          {isOpen && (
                            <p
                              className="text-[11px] text-[#64748B] mt-1.5 leading-relaxed ps-6"
                              dir="auto"
                            >
                              {item.detail}
                            </p>
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* 4. Possible Positioning Errors & Recommended Corrections */}
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-3.5 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm sm:text-base font-bold text-[#101D30]">
                    {t.analysis.secErrors}
                  </h3>
                </div>

                {analysis.possiblePositioningErrors.length === 0 ? (
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70 px-3.5 py-3 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#0F8C7D] shrink-0" />
                    <span>{t.analysis.noErrors}</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {analysis.possiblePositioningErrors.map((errItem, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#F5F8FC] border border-slate-200/70 p-3.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p
                              className="text-xs font-bold text-[#101D30]"
                              dir="auto"
                            >
                              {errItem.error}
                            </p>
                            <p
                              className="text-xs text-[#64748B] leading-relaxed"
                              dir="auto"
                            >
                              {errItem.impact}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 sm:border-s sm:border-slate-200 sm:ps-3">
                          <CheckCircle2 className="w-4 h-4 text-[#0F8C7D] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-[#0F8C7D]">
                              {t.analysis.recommendedCorrections}
                            </p>
                            <p
                              className="text-xs text-slate-700 leading-relaxed"
                              dir="auto"
                            >
                              {errItem.correction}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Key Takeaways / Expandable Educational Explanation */}
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 space-y-3 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm sm:text-base font-bold text-[#101D30]">
                      {t.analysis.keyTakeawaysTitle}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsTakeawayExpanded((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F8FC] border border-slate-200 text-xs font-semibold text-[#101D30] hover:border-[#20B8A6] transition-colors shrink-0 min-h-[34px]"
                  >
                    <span>
                      {isTakeawayExpanded
                        ? t.analysis.showLess
                        : t.analysis.learnMore}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 text-[#20B8A6] ${
                        isRtl ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <p
                  className="text-xs sm:text-sm text-slate-700 leading-relaxed"
                  dir="auto"
                >
                  {isTakeawayExpanded
                    ? analysis.educationalExplanation
                    : conciseTakeaway}
                </p>

                {isTakeawayExpanded &&
                  analysis.keyTakeaway &&
                  analysis.educationalExplanation !== analysis.keyTakeaway && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#6389E8]" />
                        <span>{t.analysis.secExplanation}</span>
                      </span>
                    </div>
                  )}
              </div>
            </div>
          </div>

          {duplicateNotice && (
            <div className="rounded-xl bg-[#E8F8F5] border border-[#20B8A6]/45 px-4 py-2.5 flex items-center gap-2 text-xs font-medium text-[#0F8C7D]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.analysis.duplicateSavedNotice}</span>
            </div>
          )}

          {/* Unified Action Bar */}
          <div className="pt-3 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-3 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={isSaved || isSaving}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors min-h-[44px] whitespace-nowrap ${
                  isSaved
                    ? 'bg-[#E8F8F5] border-[#20B8A6]/60 text-[#0F8C7D]'
                    : 'bg-white border-slate-200 text-[#101D30] hover:border-[#20B8A6] disabled:opacity-60'
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#20B8A6]" />
                    <span>{t.analysis.savingBtn}</span>
                  </>
                ) : isSaved ? (
                  <>
                    <BookmarkCheck className="w-4 h-4" />
                    <span>{t.analysis.savedAnalysisBtn}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4 text-[#20B8A6]" />
                    <span>{t.analysis.saveAnalysisBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleExportPdf()}
                disabled={isExportingPdf}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#101D30] hover:border-[#6389E8] hover:bg-[#F5F8FC] disabled:opacity-60 text-xs sm:text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#6389E8]" />
                    <span>{t.analysis.exportingPdfBtn}</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4 text-[#6389E8]" />
                    <span>{t.analysis.exportPdfBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101D30] text-white text-xs sm:text-sm font-semibold hover:bg-[#192c47] active:scale-[0.99] transition-all min-h-[44px] whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#20B8A6]" />
                <span>{t.analysis.analyzeAnotherBtn}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onAskAiWithAnalysis({
                  imageDataUrl,
                  mimeType,
                  analysis,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF3FD] border border-[#6389E8]/35 text-[#3B62C9] hover:bg-[#E1EBFC] text-xs sm:text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>{t.analysis.askAiBtn}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  FileDown,
  Loader2,
  RefreshCw,
  ScanEye,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { DetectedImageType, ImageAnalysisRecord } from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';

interface AnalysisHistoryViewProps {
  records: ImageAnalysisRecord[];
  isLoading: boolean;
  storageError: string | null;
  onRetryLoad: () => void;
  onOpenAnalysis: (record: ImageAnalysisRecord) => void;
  onDeleteAnalysis: (analysisId: string) => Promise<void>;
  onStartAnalysis: () => void;
  onBack: () => void;
}

type TypeFilter = 'all' | 'radiographic_image' | 'positioning_setup';

export const AnalysisHistoryView: React.FC<AnalysisHistoryViewProps> = ({
  records,
  isLoading,
  storageError,
  onRetryLoad,
  onOpenAnalysis,
  onDeleteAnalysis,
  onStartAnalysis,
  onBack,
}) => {
  const { t, language, isRtl } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const locale = language === 'ar' ? 'ar-SA' : 'en-US';

  const getTypeLabel = (type: DetectedImageType) => {
    if (type === 'positioning_setup') return t.saved.typeSetup;
    if (type === 'radiographic_image') return t.saved.typeRadiograph;
    return t.saved.typeDefault;
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (typeFilter !== 'all' && rec.analysis.detectedImageType !== typeFilter) {
        return false;
      }
      if (!q) return true;

      const formattedDate = new Date(rec.createdAt)
        .toLocaleDateString(locale, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
        .toLowerCase();

      const haystack = [
        rec.title,
        rec.examinationName ?? '',
        rec.analysis.identifiedProjection.value,
        rec.analysis.keyTakeaway ?? '',
        rec.analysis.positioningEvaluation.summary,
        rec.analysis.patientPosition.value,
        rec.analysis.partPosition.value,
        formattedDate,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [records, typeFilter, searchQuery, locale]);

  const handleExportPdf = async (rec: ImageAnalysisRecord) => {
    if (exportingId) return;
    setActionError(null);
    setExportingId(rec.id);
    try {
      const { exportAnalysisPdfReport } = await import('../utils/pdfReport');
      await exportAnalysisPdfReport({
        title: rec.title,
        examinationName: rec.examinationName ?? rec.title,
        imageDataUrl: rec.imageDataUrl,
        analysis: rec.analysis,
        createdAt: rec.createdAt,
        language: rec.language ?? language,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : t.history.pdfError
      );
    } finally {
      setExportingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setActionError(null);
    setDeletingId(id);
    try {
      await onDeleteAnalysis(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : t.history.storageErrorTitle
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-Header */}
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
              {t.history.title}
            </h1>
            <p className="text-xs text-[#64748B] truncate">
              {t.history.subtitle}
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
          {t.history.countLabel(records.length)}
        </span>
      </div>

      {/* Storage or PDF Action Error Banner */}
      {(storageError || actionError) && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-red-900">
                {t.history.storageErrorTitle}
              </p>
              <p className="text-xs text-red-800 leading-relaxed" dir="auto">
                {actionError || storageError}
              </p>
            </div>
          </div>

          {storageError && (
            <button
              type="button"
              onClick={onRetryLoad}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101D30] text-white text-xs font-semibold hover:bg-[#192c47] transition-colors min-h-[38px] shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#20B8A6]" />
              <span>{t.history.retryBtn}</span>
            </button>
          )}
        </div>
      )}

      {/* Search & Filter Controls */}
      {!isLoading && records.length > 0 && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search
              className={`w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 ${
                isRtl ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.history.searchPlaceholder}
              className={`w-full py-2.5 rounded-xl bg-white border border-slate-200/80 text-xs sm:text-sm text-[#101D30] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#20B8A6]/40 focus:border-[#20B8A6] ${
                isRtl ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
              }`}
            />
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200/80 gap-1 shrink-0 overflow-x-auto">
            {(
              [
                { id: 'all', label: t.history.filterAll },
                { id: 'radiographic_image', label: t.history.filterRadiograph },
                { id: 'positioning_setup', label: t.history.filterSetup },
              ] as const
            ).map((opt) => {
              const active = typeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTypeFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                    active
                      ? 'bg-[#101D30] text-white'
                      : 'text-[#64748B] hover:text-[#101D30]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main List States */}
      {isLoading ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-10 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#20B8A6] mx-auto" />
          <p className="text-xs sm:text-sm font-medium text-[#64748B]">
            {t.history.loadingText}
          </p>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-8 sm:p-12 text-center space-y-3.5 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF3FD] text-[#6389E8] flex items-center justify-center mx-auto">
            <Clock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-[#101D30]">
              {t.history.emptyTitle}
            </p>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
              {t.history.emptyDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAnalysis}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101D30] text-white text-xs sm:text-sm font-semibold hover:bg-[#192c47] transition-colors min-h-[44px]"
          >
            <ScanEye className="w-4 h-4 text-[#20B8A6]" />
            <span>{t.history.startAnalysisBtn}</span>
          </button>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[#101D30]">
            {t.history.noMatchesTitle}
          </p>
          <p className="text-xs text-[#64748B]">{t.history.noMatchesDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecords.map((rec) => {
            const summaryText =
              rec.analysis.keyTakeaway?.trim() ||
              rec.analysis.positioningEvaluation.summary;
            const examTitle = rec.examinationName?.trim() || rec.title;
            const projectionName = rec.analysis.identifiedProjection.value;
            const showProjectionSubtitle =
              projectionName &&
              projectionName.trim().toLowerCase() !== examTitle.trim().toLowerCase();
            const isExporting = exportingId === rec.id;
            const isDeleting = deletingId === rec.id;
            const isConfirmingDelete = confirmDeleteId === rec.id;
            const formattedDate = new Date(rec.createdAt).toLocaleString(
              locale,
              {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }
            );

            return (
              <article
                key={rec.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 flex flex-col justify-between gap-3.5 shadow-[0_4px_20px_-10px_rgba(16,29,48,0.06)]"
              >
                <div className="space-y-3">
                  {/* Top Info Row */}
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenAnalysis(rec)}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-[#0B1626] border border-slate-200/90 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8A6]"
                      aria-label={examTitle}
                    >
                      <img
                        src={rec.imageDataUrl}
                        alt={examTitle}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                        <span className="text-[#0F8C7D]">
                          {getTypeLabel(rec.analysis.detectedImageType)}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#64748B] tabular-nums">
                          {formattedDate}
                        </span>
                      </div>

                      <h2
                        className="text-sm sm:text-base font-bold text-[#101D30] leading-snug truncate"
                        dir="auto"
                      >
                        {examTitle}
                      </h2>

                      {showProjectionSubtitle && (
                        <p
                          className="text-xs font-medium text-[#4B72D6] truncate"
                          dir="auto"
                        >
                          {t.history.projectionLabel}: {projectionName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Short Result Summary */}
                  <p
                    className="text-xs text-[#64748B] leading-relaxed line-clamp-2"
                    dir="auto"
                  >
                    {summaryText}
                  </p>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenAnalysis(rec)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101D30] text-white text-xs font-semibold hover:bg-[#192c47] transition-colors min-h-[38px] whitespace-nowrap"
                    >
                      <ScanEye className="w-3.5 h-3.5 text-[#20B8A6]" />
                      <span>{t.history.viewFullBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => void handleExportPdf(rec)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EEF3FD] border border-[#6389E8]/35 text-[#3B62C9] hover:bg-[#E1EBFC] disabled:opacity-60 text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap"
                    >
                      {isExporting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>{t.history.exportingPdfBtn}</span>
                        </>
                      ) : (
                        <>
                          <FileDown className="w-3.5 h-3.5" />
                          <span>{t.history.exportPdfBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => void handleDelete(rec.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700 disabled:opacity-60 transition-colors min-h-[34px] whitespace-nowrap"
                      >
                        {isDeleting ? '...' : t.history.confirmDeleteBtn}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F5F8FC] text-[#64748B] hover:text-[#101D30] text-[11px] font-semibold transition-colors min-h-[34px] whitespace-nowrap"
                      >
                        {t.history.cancelDeleteBtn}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(rec.id)}
                      className="w-9 h-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                      aria-label={`${t.history.deleteBtn}: ${examTitle}`}
                      title={t.history.deleteBtn}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Privacy & Persistent Storage Disclosure */}
      <div className="flex items-start gap-2 pt-2 text-[11px] text-[#64748B]">
        <ShieldCheck className="w-4 h-4 text-[#20B8A6] shrink-0 mt-0.5" />
        <p className="leading-relaxed">{t.history.storagePrivacyNote}</p>
      </div>
    </div>
  );
};

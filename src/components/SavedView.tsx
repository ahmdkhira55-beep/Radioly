import React, { useState } from 'react';
import { Bookmark, ChevronRight, ScanEye, Trash2 } from 'lucide-react';
import { BODY_PARTS, getProjectionById } from '../data/positioningLibrary';
import { localizeBodyPart, localizeProjection } from '../data/positioningLibraryAr';
import { ImageAnalysisRecord, SavedPosition } from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';

interface SavedViewProps {
  savedPositions: SavedPosition[];
  savedAnalyses: ImageAnalysisRecord[];
  onOpenPosition: (projectionId: string) => void;
  onRemovePosition: (projectionId: string) => void;
  onOpenAnalysis: (record: ImageAnalysisRecord) => void;
  onRemoveAnalysis: (analysisId: string) => void;
  onExplorePositions: () => void;
  onStartAnalysis: () => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  savedPositions,
  savedAnalyses,
  onOpenPosition,
  onRemovePosition,
  onOpenAnalysis,
  onRemoveAnalysis,
  onExplorePositions,
  onStartAnalysis,
}) => {
  const { t, language, isRtl } = useTranslation();
  const [tab, setTab] = useState<'positions' | 'analyses'>('positions');
  const locale = language === 'ar' ? 'ar-SA' : 'en-US';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-[#101D30]">{t.saved.title}</h1>
        <p className="text-xs sm:text-sm text-[#64748B]">{t.saved.subtitle}</p>
      </div>

      {/* Segmented Switch */}
      <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200/80 gap-1">
        <button
          type="button"
          onClick={() => setTab('positions')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] tabular-nums ${
            tab === 'positions'
              ? 'bg-[#101D30] text-white'
              : 'text-[#64748B] hover:text-[#101D30]'
          }`}
        >
          {t.saved.positionsTab(savedPositions.length)}
        </button>
        <button
          type="button"
          onClick={() => setTab('analyses')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] tabular-nums ${
            tab === 'analyses'
              ? 'bg-[#101D30] text-white'
              : 'text-[#64748B] hover:text-[#101D30]'
          }`}
        >
          {t.saved.analysesTab(savedAnalyses.length)}
        </button>
      </div>

      {tab === 'positions' ? (
        savedPositions.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/80 p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#E8F8F5] text-[#20B8A6] flex items-center justify-center mx-auto">
              <Bookmark className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#101D30]">
                {t.saved.emptyPosTitle}
              </p>
              <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                {t.saved.emptyPosDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onExplorePositions}
              className="px-4 py-2.5 rounded-xl bg-[#101D30] text-white text-xs font-semibold hover:bg-[#192c47] transition-colors min-h-[40px]"
            >
              {t.saved.browseExplorerBtn}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {savedPositions.map((item) => {
              const rawPart = BODY_PARTS.find((b) => b.id === item.bodyPartId);
              const partName = rawPart
                ? localizeBodyPart(rawPart, language).name
                : item.bodyPartId;
              const rawProj = getProjectionById(item.projectionId);
              const displayTitle = rawProj
                ? localizeProjection(rawProj, language).positionName
                : item.positionName;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPosition(item.projectionId)}
                    className="flex-1 text-start min-w-0 space-y-1"
                  >
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#20B8A6]">
                      {partName}
                    </span>
                    <h3 className="text-sm font-semibold text-[#101D30] truncate">
                      {displayTitle}
                    </h3>
                    <p className="text-[11px] text-[#64748B]">
                      {t.saved.savedPrefix}{' '}
                      {new Date(item.savedAt).toLocaleDateString(locale)}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRemovePosition(item.projectionId)}
                      className="w-9 h-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
                      aria-label={displayTitle}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPosition(item.projectionId)}
                      className="w-9 h-9 rounded-xl text-slate-400 hover:text-[#101D30] hover:bg-slate-100 flex items-center justify-center transition-colors"
                      aria-label={displayTitle}
                    >
                      <ChevronRight
                        className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : savedAnalyses.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200/80 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EEF3FD] text-[#6389E8] flex items-center justify-center mx-auto">
            <ScanEye className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#101D30]">
              {t.saved.emptyAnalTitle}
            </p>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
              {t.saved.emptyAnalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartAnalysis}
            className="px-4 py-2.5 rounded-xl bg-[#101D30] text-white text-xs font-semibold hover:bg-[#192c47] transition-colors min-h-[40px]"
          >
            {t.saved.startAnalysisBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {savedAnalyses.map((rec) => (
            <div
              key={rec.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => onOpenAnalysis(rec)}
                className="flex items-center gap-3.5 flex-1 min-w-0 text-start"
              >
                <img
                  src={rec.imageDataUrl}
                  alt={rec.title}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover bg-[#101D30] shrink-0"
                />
                <div className="min-w-0 space-y-0.5">
                  <span className="text-[11px] font-medium text-[#6389E8]">
                    {rec.analysis.detectedImageType === 'positioning_setup'
                      ? t.saved.typeSetup
                      : rec.analysis.detectedImageType === 'radiographic_image'
                        ? t.saved.typeRadiograph
                        : t.saved.typeDefault}
                  </span>
                  <h3 className="text-sm font-semibold text-[#101D30] truncate" dir="auto">
                    {rec.title}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    {new Date(rec.createdAt).toLocaleDateString(locale)} ·{' '}
                    {rec.analysis.annotations.length} {t.saved.markersSuffix}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onRemoveAnalysis(rec.id)}
                className="w-9 h-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors"
                aria-label={rec.title}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

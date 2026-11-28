import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  MessageSquarePlus,
  Search,
} from 'lucide-react';
import {
  BODY_PARTS,
  PROJECTIONS,
  getProjectionById,
  getProjectionsByBodyPart,
} from '../data/positioningLibrary';
import {
  localizeBodyPart,
  localizeProjection,
} from '../data/positioningLibraryAr';
import { BodyPartRegionId, Projection } from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';
import { EducationalReferenceDiagram } from './EducationalReferenceDiagram';

interface PositioningExplorerViewProps {
  initialProjectionId?: string | null;
  savedProjectionIds: Set<string>;
  onToggleSavePosition: (projection: Projection) => void;
  onAskAiTutor: (projection: Projection) => void;
  onBack: () => void;
}

export const PositioningExplorerView: React.FC<PositioningExplorerViewProps> = ({
  initialProjectionId,
  savedProjectionIds,
  onToggleSavePosition,
  onAskAiTutor,
  onBack,
}) => {
  const { t, language, isRtl } = useTranslation();

  const initialProj = initialProjectionId
    ? getProjectionById(initialProjectionId)
    : undefined;

  const [selectedRegion, setSelectedRegion] = useState<BodyPartRegionId | 'all'>(
    initialProj?.bodyPartId ?? 'chest'
  );
  const [selectedProjectionId, setSelectedProjectionId] = useState<string | null>(
    initialProj?.id ?? null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    positioning: true,
    technical: true,
    anatomy: false,
    criteria: false,
    errors: false,
  });

  const localizedBodyParts = useMemo(
    () => BODY_PARTS.map((b) => localizeBodyPart(b, language)),
    [language]
  );

  const activeRawProjection = selectedProjectionId
    ? getProjectionById(selectedProjectionId) ?? null
    : null;

  const activeProjection = activeRawProjection
    ? localizeProjection(activeRawProjection, language)
    : null;

  const filteredProjections = useMemo(() => {
    const base =
      selectedRegion === 'all'
        ? PROJECTIONS
        : getProjectionsByBodyPart(selectedRegion);
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? PROJECTIONS.filter((p) => {
          const loc = localizeProjection(p, language);
          return (
            p.positionName.toLowerCase().includes(q) ||
            loc.positionName.toLowerCase().includes(q) ||
            p.shortCode.toLowerCase().includes(q) ||
            p.arabicTitle.includes(q) ||
            p.technique.anatomyDemonstrated.some((a) =>
              a.toLowerCase().includes(q)
            ) ||
            loc.technique.anatomyDemonstrated.some((a) =>
              a.toLowerCase().includes(q)
            )
          );
        })
      : base;

    return list.map((p) => localizeProjection(p, language));
  }, [selectedRegion, searchQuery, language]);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (activeProjection && activeRawProjection) {
    const isSaved = savedProjectionIds.has(activeProjection.id);
    const region = localizedBodyParts.find(
      (b) => b.id === activeProjection.bodyPartId
    );

    return (
      <div className="space-y-5">
        {/* Sub-Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSelectedProjectionId(null)}
              className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#101D30] hover:bg-slate-50 transition-colors shrink-0"
              aria-label={t.common.backToList}
            >
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span>{region?.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tech">{activeProjection.shortCode}</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-[#101D30] truncate">
                {activeProjection.positionName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSavePosition(activeRawProjection)}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                isSaved
                  ? 'bg-[#E8F8F5] border-[#20B8A6]/40 text-[#0F8C7D]'
                  : 'bg-white border-slate-200 text-[#64748B] hover:text-[#101D30]'
              }`}
              aria-label={isSaved ? t.analysis.savedBtn : t.analysis.saveBtn}
              title={isSaved ? t.analysis.savedBtn : t.analysis.saveBtn}
            >
              {isSaved ? (
                <BookmarkCheck className="w-4 h-4" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onAskAiTutor(activeProjection)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6389E8] text-white text-xs font-semibold hover:bg-[#5277d6] transition-colors min-h-[40px] whitespace-nowrap"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.explorer.askAiTutor}</span>
              <span className="sm:hidden">{t.explorer.askAiShort}</span>
            </button>
          </div>
        </div>

        {/* Layout: Diagram + Expandable Positioning Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
            {activeProjection.educationalImages[0] && (
              <EducationalReferenceDiagram
                diagram={activeProjection.educationalImages[0]}
                sid={activeProjection.technicalFactors.sid}
                crAngle={activeProjection.technicalFactors.centralRayAngle}
              />
            )}

            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#64748B]">{t.explorer.altTitleLabel}</span>
                <span
                  className="font-semibold text-[#101D30]"
                  dir={language === 'ar' ? 'ltr' : 'rtl'}
                >
                  {language === 'ar'
                    ? activeRawProjection.positionName
                    : activeProjection.arabicTitle}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-2 text-xs text-[#64748B] leading-relaxed">
                <strong className="text-[#101D30] font-semibold">
                  {t.explorer.clinicalNoteLabel}:{' '}
                </strong>
                {activeProjection.technique.clinicalNotes}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {/* 1. Patient & Part Position */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleGroup('positioning')}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50/70 min-h-[52px]"
              >
                <span className="text-sm font-semibold text-[#101D30]">
                  {t.explorer.groupPositioning}
                </span>
                {openGroups.positioning ? (
                  <ChevronUp className="w-4 h-4 text-[#64748B]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                )}
              </button>
              {openGroups.positioning && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3 text-xs sm:text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#20B8A6] mb-1">
                      {t.explorer.patientPosition}
                    </p>
                    <p className="text-[#101D30] leading-relaxed">
                      {activeProjection.technique.patientPosition}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6389E8] mb-1">
                      {t.explorer.partPosition}
                    </p>
                    <p className="text-[#101D30] leading-relaxed">
                      {activeProjection.technique.partPosition}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Central Ray, SID & IR Placement */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleGroup('technical')}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50/70 min-h-[52px]"
              >
                <span className="text-sm font-semibold text-[#101D30]">
                  {t.explorer.groupTechnical}
                </span>
                {openGroups.technical ? (
                  <ChevronUp className="w-4 h-4 text-[#64748B]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                )}
              </button>
              {openGroups.technical && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F5F8FC] p-3 space-y-0.5">
                    <span className="text-[#64748B]">{t.explorer.centralRay}</span>
                    <p className="font-semibold text-[#101D30]">
                      {activeProjection.technicalFactors.centralRayAngle}
                    </p>
                    <p className="text-[#64748B]">
                      {activeProjection.technicalFactors.centralRayLocation}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F5F8FC] p-3 space-y-0.5">
                    <span className="text-[#64748B]">{t.explorer.sid}</span>
                    <p className="font-mono-tech font-semibold text-[#101D30]">
                      {activeProjection.technicalFactors.sid}
                    </p>
                    <p className="text-[#64748B]">
                      {activeProjection.technicalFactors.gridUsage}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F5F8FC] p-3 space-y-0.5">
                    <span className="text-[#64748B]">{t.explorer.irPlacement}</span>
                    <p className="font-mono-tech font-semibold text-[#101D30]">
                      {activeProjection.technicalFactors.imageReceptorSize}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F5F8FC] p-3 space-y-0.5">
                    <span className="text-[#64748B]">
                      {t.explorer.respirationCollimation}
                    </span>
                    <p className="font-semibold text-[#101D30]">
                      {activeProjection.technicalFactors.respirationInstruction}
                    </p>
                    <p className="text-[#64748B]">
                      {activeProjection.technicalFactors.collimationNote}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Anatomy Demonstrated */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleGroup('anatomy')}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50/70 min-h-[52px]"
              >
                <span className="text-sm font-semibold text-[#101D30]">
                  {t.explorer.groupAnatomy}
                </span>
                {openGroups.anatomy ? (
                  <ChevronUp className="w-4 h-4 text-[#64748B]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                )}
              </button>
              {openGroups.anatomy && (
                <ul className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-[#101D30] list-disc ps-8">
                  {activeProjection.technique.anatomyDemonstrated.map(
                    (item, i) => (
                      <li key={i} className="leading-relaxed">
                        {item}
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>

            {/* 4. Image Evaluation Criteria */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleGroup('criteria')}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50/70 min-h-[52px]"
              >
                <span className="text-sm font-semibold text-[#101D30]">
                  {t.explorer.groupCriteria}
                </span>
                {openGroups.criteria ? (
                  <ChevronUp className="w-4 h-4 text-[#64748B]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                )}
              </button>
              {openGroups.criteria && (
                <ul className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-[#101D30] list-disc ps-8">
                  {activeProjection.technique.imageEvaluationCriteria.map(
                    (item, i) => (
                      <li key={i} className="leading-relaxed">
                        {item}
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>

            {/* 5. Common Positioning Errors */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleGroup('errors')}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-slate-50/70 min-h-[52px]"
              >
                <span className="text-sm font-semibold text-[#101D30]">
                  {t.explorer.groupErrors}
                </span>
                {openGroups.errors ? (
                  <ChevronUp className="w-4 h-4 text-[#64748B]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                )}
              </button>
              {openGroups.errors && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
                  {activeProjection.technique.commonPositioningErrors.map(
                    (err, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-[#F5F8FC] p-3 space-y-1 text-xs"
                      >
                        <p className="font-semibold text-[#101D30]">
                          {err.error}
                        </p>
                        <p className="text-[#64748B]">
                          <strong className="text-[#101D30] font-medium">
                            {t.explorer.radiographicSign}:{' '}
                          </strong>
                          {err.appearance}
                        </p>
                        <p className="text-[#0F8C7D]">
                          <strong className="font-medium">
                            {t.explorer.correction}:{' '}
                          </strong>
                          {err.correction}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Sub-Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#101D30] hover:bg-slate-50 transition-colors shrink-0"
          aria-label={t.common.backToHome}
        >
          <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
        </button>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#101D30]">
            {t.explorer.title}
          </h1>
          <p className="text-xs text-[#64748B]">{t.explorer.subtitle}</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search
          className={`w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
            isRtl ? 'right-4' : 'left-4'
          }`}
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.explorer.searchPlaceholder}
          className={`w-full py-3 rounded-2xl bg-white border border-slate-200/80 text-sm text-[#101D30] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#20B8A6]/40 focus:border-[#20B8A6] ${
            isRtl ? 'pr-11 pl-4' : 'pl-11 pr-4'
          }`}
        />
      </div>

      {/* 7 Anatomical Region Filters */}
      {!searchQuery.trim() && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {localizedBodyParts.map((region) => {
            const active = selectedRegion === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => setSelectedRegion(region.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all min-h-[40px] ${
                  active
                    ? 'bg-[#101D30] text-white shadow-sm'
                    : 'bg-white text-[#64748B] border border-slate-200/80 hover:text-[#101D30]'
                }`}
              >
                {region.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Region Summary */}
      {!searchQuery.trim() && selectedRegion !== 'all' && (
        <div className="px-1">
          <p className="text-xs text-[#64748B]">
            {localizedBodyParts.find((b) => b.id === selectedRegion)?.summary}
          </p>
        </div>
      )}

      {/* Projections List */}
      {filteredProjections.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-8 text-center space-y-1">
          <p className="text-sm font-semibold text-[#101D30]">
            {t.explorer.noMatchesTitle}
          </p>
          <p className="text-xs text-[#64748B]">{t.explorer.noMatchesDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredProjections.map((proj) => {
            const isSaved = savedProjectionIds.has(proj.id);
            const rawProj = getProjectionById(proj.id) ?? proj;
            return (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-slate-200/75 p-4 shadow-[0_4px_18px_-8px_rgba(16,29,48,0.06)] flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProjectionId(proj.id)}
                  className="flex-1 text-start min-w-0 space-y-1 focus-visible:outline-none"
                >
                  <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                    <span className="font-mono-tech font-medium text-[#20B8A6]">
                      {proj.shortCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.explorer.difficulty[proj.difficulty]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tech">
                      {proj.technicalFactors.sid.split('(')[0].trim()}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-[15px] font-semibold text-[#101D30] truncate">
                    {proj.positionName}
                  </h3>
                  <p className="text-xs text-[#64748B] truncate">
                    {t.explorer.crShort}: {proj.technicalFactors.centralRayAngle} —{' '}
                    {proj.technicalFactors.centralRayLocation}
                  </p>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleSavePosition(rawProj)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isSaved
                        ? 'text-[#0F8C7D] bg-[#E8F8F5]'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-[#101D30]'
                    }`}
                    aria-label={isSaved ? t.analysis.savedBtn : t.analysis.saveBtn}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProjectionId(proj.id)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-[#101D30]"
                    aria-label={proj.positionName}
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
      )}
    </div>
  );
};

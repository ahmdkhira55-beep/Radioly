import React, { useEffect, useState } from 'react';
import { Check, Database, Trash2, User } from 'lucide-react';
import {
  DatabaseIntegrationMeta,
  PreferredLanguage,
  UserProfile,
} from '../db/schema';
import { useTranslation } from '../i18n/LanguageContext';

interface ProfileViewProps {
  profile: UserProfile;
  savedPositionCount: number;
  savedAnalysisCount: number;
  dbMeta: DatabaseIntegrationMeta;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onClearLocalData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  savedPositionCount,
  savedAnalysisCount,
  dbMeta,
  onUpdateProfile,
  onClearLocalData,
}) => {
  const { t, language, setLanguage } = useTranslation();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [academicLevel, setAcademicLevel] = useState(profile.academicLevel);
  const [selectedLang, setSelectedLang] = useState<PreferredLanguage>(language);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSelectedLang(language);
  }, [language]);

  const handleLanguageSelect = (lang: PreferredLanguage) => {
    setSelectedLang(lang);
    setLanguage(lang);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      displayName: displayName.trim() || 'Student',
      academicLevel: academicLevel.trim() || 'Radiologic Technology',
      preferredLanguage: selectedLang,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#EBF0F7] text-[#101D30] flex items-center justify-center shrink-0">
          <User className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#101D30]">
            {profile.displayName}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {profile.academicLevel}
          </p>
        </div>
      </div>

      {/* Study Activity Summary */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-1">
          <span className="text-xs text-[#64748B]">
            {t.profile.savedPositions}
          </span>
          <p className="text-2xl font-bold text-[#101D30] tabular-nums">
            {savedPositionCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-1">
          <span className="text-xs text-[#64748B]">
            {t.profile.savedAnalyses}
          </span>
          <p className="text-2xl font-bold text-[#101D30] tabular-nums">
            {savedAnalysisCount}
          </p>
        </div>
      </div>

      {/* Preferences Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4"
      >
        <h2 className="text-sm font-bold text-[#101D30]">
          {t.profile.learningPreferences}
        </h2>

        <div className="space-y-1.5">
          <label
            htmlFor="displayName"
            className="block text-xs font-medium text-[#64748B]"
          >
            {t.profile.displayNameLabel}
          </label>
          <input
            id="displayName"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F8FC] border border-slate-200 text-sm text-[#101D30] focus:outline-none focus:ring-2 focus:ring-[#20B8A6]/40 focus:border-[#20B8A6]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="academicLevel"
            className="block text-xs font-medium text-[#64748B]"
          >
            {t.profile.programLabel}
          </label>
          <input
            id="academicLevel"
            type="text"
            value={academicLevel}
            onChange={(e) => setAcademicLevel(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F8FC] border border-slate-200 text-sm text-[#101D30] focus:outline-none focus:ring-2 focus:ring-[#20B8A6]/40 focus:border-[#20B8A6]"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[#64748B]">
            {t.profile.languageLabel}
          </span>
          <div className="grid grid-cols-2 gap-2 bg-[#F5F8FC] p-1 rounded-xl">
            {(
              [
                { id: 'en', label: t.common.english },
                { id: 'ar', label: t.common.arabic },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLanguageSelect(opt.id)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] ${
                  selectedLang === opt.id
                    ? 'bg-white text-[#101D30] shadow-sm'
                    : 'text-[#64748B] hover:text-[#101D30]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101D30] text-white text-xs font-semibold hover:bg-[#192c47] transition-colors min-h-[42px]"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-[#20B8A6]" />
                <span>{t.profile.savedNotice}</span>
              </>
            ) : (
              <span>{t.profile.saveBtn}</span>
            )}
          </button>

          <button
            type="button"
            onClick={onClearLocalData}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-colors min-h-[40px]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.profile.resetBtn}</span>
          </button>
        </div>
      </form>

      {/* Structured Database Architecture Status */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-2.5">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#6389E8]" />
          <h2 className="text-sm font-bold text-[#101D30]">
            {t.profile.dbTitle}
          </h2>
        </div>
        <p className="text-xs text-[#64748B] leading-relaxed">
          {t.profile.dbDescPrefix} (
          <span className="font-mono-tech text-[#101D30]">
            v{dbMeta.schemaVersion}
          </span>
          ). {t.profile.dbDescSuffix}
        </p>
      </div>

      {/* About RadioGuide */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[#20B8A6] text-sm" aria-hidden="true">
              ✦
            </span>
            <h2 className="text-sm font-bold text-[#101D30]">
              {t.credits.aboutTitle}
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-[#64748B] tabular-nums">
            {t.credits.yearValue}
          </span>
        </div>

        <p className="text-xs text-[#64748B] leading-relaxed">
          {t.credits.description}
        </p>

        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="space-y-0.5">
            <span className="text-[11px] text-[#64748B] block">
              {t.credits.projectNameLabel}
            </span>
            <span className="font-semibold text-[#101D30]">
              {t.credits.projectNameValue}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="text-[11px] text-[#64748B] block">
              {t.credits.creatorLabel}
            </span>
            <span className="text-sm font-bold text-[#101D30]">
              {t.credits.creatorName}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="text-[11px] text-[#64748B] block">
              {t.credits.yearLabel}
            </span>
            <span className="font-mono-tech font-semibold text-[#101D30] tabular-nums">
              {t.credits.yearValue}
            </span>
          </div>
        </div>

        <p className="pt-2 border-t border-slate-100 text-[11px] text-[#64748B]">
          {t.credits.copyright}
        </p>
      </section>
    </div>
  );
};

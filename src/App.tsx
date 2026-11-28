import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Clock,
  GraduationCap,
  Home,
  MessageSquare,
  ScanEye,
  User,
} from 'lucide-react';
import { AnalysisHistoryView } from './components/AnalysisHistoryView';
import { BrandLogo } from './components/BrandLogo';
import { AppScreen, HomeView } from './components/HomeView';
import { ImageAnalysisView } from './components/ImageAnalysisView';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import {
  ActiveChatImageContext,
  LearningChatView,
} from './components/LearningChatView';
import { PositioningExplorerView } from './components/PositioningExplorerView';
import { ProfileView } from './components/ProfileView';
import { SavedView } from './components/SavedView';
import {
  clearAnalysisHistory,
  deleteAnalysisFromHistory,
  loadAnalysisHistory,
  saveAnalysisToHistory,
} from './db/analysisStorage';
import { repository } from './db/repository';
import {
  ImageAnalysisRecord,
  PreferredLanguage,
  Projection,
  SavedPosition,
  UserProfile,
} from './db/schema';
import { LanguageProvider, useTranslation } from './i18n/LanguageContext';

interface RadioGuideShellProps {
  profile: UserProfile;
  savedPositions: SavedPosition[];
  savedAnalyses: ImageAnalysisRecord[];
  isHistoryLoading: boolean;
  historyError: string | null;
  onRetryLoadHistory: () => void;
  onToggleSavePosition: (projection: Projection) => void;
  onSaveAnalysis: (
    record: Omit<ImageAnalysisRecord, 'id' | 'userId' | 'createdAt'>
  ) => Promise<{ record: ImageAnalysisRecord; isDuplicate: boolean }>;
  onRemoveAnalysis: (id: string) => Promise<void>;
  onRemoveSavedPosition: (projectionId: string) => void;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onClearLocalData: () => Promise<void>;
}

const RadioGuideShell: React.FC<RadioGuideShellProps> = ({
  profile,
  savedPositions,
  savedAnalyses,
  isHistoryLoading,
  historyError,
  onRetryLoadHistory,
  onToggleSavePosition,
  onSaveAnalysis,
  onRemoveAnalysis,
  onRemoveSavedPosition,
  onUpdateProfile,
  onClearLocalData,
}) => {
  const { t, dir } = useTranslation();

  const [screen, setScreen] = useState<AppScreen>('home');
  const [selectedAnalysisRecord, setSelectedAnalysisRecord] =
    useState<ImageAnalysisRecord | null>(null);
  const [selectedExplorerProjectionId, setSelectedExplorerProjectionId] =
    useState<string | null>(null);
  const [chatImageContext, setChatImageContext] =
    useState<ActiveChatImageContext | null>(null);
  const [chatProjectionContext, setChatProjectionContext] =
    useState<Projection | null>(null);

  const savedProjectionIds = useMemo(
    () => new Set(savedPositions.map((p) => p.projectionId)),
    [savedPositions]
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.common.goodMorning;
    if (hour < 17) return t.common.goodAfternoon;
    return t.common.goodEvening;
  };

  const handleNavigate = (next: AppScreen) => {
    if (next === 'analysis') {
      setSelectedAnalysisRecord(null);
    }
    if (next === 'explorer') {
      setSelectedExplorerProjectionId(null);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sidebarNavItems: Array<{
    id: AppScreen;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    dividerAbove?: boolean;
  }> = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'analysis', label: t.home.tool1Title, Icon: ScanEye },
    { id: 'history', label: t.nav.history, Icon: Clock },
    { id: 'explorer', label: t.home.tool2Title, Icon: BookOpen },
    { id: 'chat', label: t.home.tool3Title, Icon: MessageSquare },
    { id: 'saved', label: t.nav.saved, Icon: Bookmark, dividerAbove: true },
    { id: 'profile', label: t.nav.profile, Icon: User },
  ];

  const isBottomTabActive = (tab: 'home' | 'history' | 'saved' | 'profile') => {
    if (tab === 'home') {
      return (
        screen === 'home' ||
        screen === 'analysis' ||
        screen === 'explorer' ||
        screen === 'chat'
      );
    }
    return screen === tab;
  };

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#F5F8FC] text-[#101D30] flex flex-col lg:flex-row"
    >
      {/* Unified Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 bg-white border-e border-slate-200/80 flex-col justify-between p-5 sticky top-0 h-screen">
        <div className="space-y-7">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="w-full flex items-center gap-3 text-start group focus-visible:outline-none"
          >
            <BrandLogo size={38} />
            <div className="min-w-0">
              <span className="block text-base font-bold tracking-tight text-[#101D30] group-hover:text-[#20B8A6] transition-colors whitespace-nowrap">
                RadioGuide
              </span>
              <span className="block text-[11px] text-[#64748B] truncate">
                {t.common.tagline}
              </span>
            </div>
          </button>

          <nav className="space-y-1.5" aria-label="Primary navigation">
            {sidebarNavItems.map(({ id, label, Icon, dividerAbove }) => {
              const active = screen === id;
              return (
                <React.Fragment key={id}>
                  {dividerAbove && (
                    <div className="my-3 border-t border-slate-200/70" />
                  )}
                  <button
                    type="button"
                    onClick={() => handleNavigate(id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors text-start min-h-[42px] ${
                      active
                        ? 'bg-[#101D30] text-white shadow-sm'
                        : 'text-[#64748B] hover:bg-[#F5F8FC] hover:text-[#101D30]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#20B8A6]' : 'text-[#64748B]'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-200/70 space-y-3">
          <div className="flex items-center gap-2.5 text-[#64748B]">
            <GraduationCap className="w-4 h-4 text-[#20B8A6] shrink-0" />
            <span className="text-xs font-medium leading-snug">
              {t.analysis.sidebarTagline}
            </span>
          </div>

          <div className="pt-2.5 border-t border-slate-100 space-y-0.5">
            <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
              <span className="text-[#20B8A6]" aria-hidden="true">
                ✦
              </span>
              <span>{t.credits.designedBy}</span>
            </p>
            <p className="text-sm font-bold text-[#101D30] ps-4">
              {t.credits.creatorName}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Responsive Viewport Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Unified Clinical Top Header */}
        <header className="sticky top-0 z-30 bg-[#F5F8FC]/92 backdrop-blur-md border-b border-slate-200/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
            {/* Start Zone: Mobile Brand + Greeting / Desktop Greeting */}
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="flex items-center gap-3 text-start min-w-0 focus-visible:outline-none"
            >
              <div className="lg:hidden shrink-0">
                <BrandLogo size={34} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase leading-none truncate">
                  {getGreeting()} · {t.common.radioguide}
                </p>
                <p className="text-sm sm:text-base font-bold text-[#101D30] leading-tight truncate mt-0.5">
                  {t.common.hello}, {profile.displayName}
                </p>
              </div>
            </button>

            {/* End Zone: Globe Language Switcher + Profile Button */}
            <div className="flex items-center gap-2 shrink-0">
              <LanguageSwitcher variant="light" />
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                  screen === 'profile'
                    ? 'bg-[#101D30] text-white'
                    : 'bg-[#EBF0F7] text-[#101D30] hover:bg-slate-200'
                }`}
                aria-label={t.common.profileSettings}
                title={t.common.profileSettings}
              >
                <User className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Unified Content Workspace */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-20 lg:pb-10">
          {screen === 'home' && <HomeView onNavigate={handleNavigate} />}

          {screen === 'analysis' && (
            <ImageAnalysisView
              key={selectedAnalysisRecord?.id ?? 'new-analysis'}
              activeRecord={selectedAnalysisRecord}
              onAnalysisComplete={onSaveAnalysis}
              onAskAiWithAnalysis={(ctx) => {
                setChatImageContext(ctx);
                setScreen('chat');
              }}
              onBack={() => handleNavigate('home')}
            />
          )}

          {screen === 'history' && (
            <AnalysisHistoryView
              records={savedAnalyses}
              isLoading={isHistoryLoading}
              storageError={historyError}
              onRetryLoad={onRetryLoadHistory}
              onOpenAnalysis={(record) => {
                setSelectedAnalysisRecord(record);
                setScreen('analysis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDeleteAnalysis={onRemoveAnalysis}
              onStartAnalysis={() => handleNavigate('analysis')}
              onBack={() => handleNavigate('home')}
            />
          )}

          {screen === 'explorer' && (
            <PositioningExplorerView
              initialProjectionId={selectedExplorerProjectionId}
              savedProjectionIds={savedProjectionIds}
              onToggleSavePosition={onToggleSavePosition}
              onAskAiTutor={(proj) => {
                setChatProjectionContext(proj);
                setScreen('chat');
              }}
              onBack={() => handleNavigate('home')}
            />
          )}

          {screen === 'chat' && (
            <LearningChatView
              activeImageContext={chatImageContext}
              activeProjectionContext={chatProjectionContext}
              onClearImageContext={() => setChatImageContext(null)}
              onClearProjectionContext={() => setChatProjectionContext(null)}
              onBack={() => handleNavigate('home')}
            />
          )}

          {screen === 'saved' && (
            <SavedView
              savedPositions={savedPositions}
              savedAnalyses={savedAnalyses}
              onOpenPosition={(projectionId) => {
                setSelectedExplorerProjectionId(projectionId);
                setScreen('explorer');
              }}
              onRemovePosition={onRemoveSavedPosition}
              onOpenAnalysis={(record) => {
                setSelectedAnalysisRecord(record);
                setScreen('analysis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onRemoveAnalysis={onRemoveAnalysis}
              onExplorePositions={() => handleNavigate('explorer')}
              onStartAnalysis={() => handleNavigate('analysis')}
            />
          )}

          {screen === 'profile' && (
            <ProfileView
              profile={profile}
              savedPositionCount={savedPositions.length}
              savedAnalysisCount={savedAnalyses.length}
              dbMeta={repository.meta}
              onUpdateProfile={onUpdateProfile}
              onClearLocalData={onClearLocalData}
            />
          )}
        </main>
      </div>

      {/* Unified Mobile Bottom Navigation Bar — Home, History, Saved, Profile */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80"
        aria-label="Mobile navigation"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 h-14 items-center">
          {(
            [
              { id: 'home', label: t.nav.home, Icon: Home },
              { id: 'history', label: t.nav.history, Icon: Clock },
              { id: 'saved', label: t.nav.saved, Icon: Bookmark },
              { id: 'profile', label: t.nav.profile, Icon: User },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = isBottomTabActive(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors px-1 ${
                  active ? 'text-[#20B8A6]' : 'text-[#64748B] hover:text-[#101D30]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
                <span className="text-[10px] font-semibold tracking-tight truncate max-w-full">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() =>
    repository.getUserProfile()
  );
  const [savedPositions, setSavedPositions] = useState<SavedPosition[]>(() =>
    repository.getSavedPositions()
  );
  const [savedAnalyses, setSavedAnalyses] = useState<ImageAnalysisRecord[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const refreshHistory = useCallback(async () => {
    setIsHistoryLoading(true);
    setHistoryError(null);
    try {
      const { records } = await loadAnalysisHistory();
      setSavedAnalyses(records);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : 'Unable to load persistent analysis history from browser storage.'
      );
      setSavedAnalyses(repository.getSavedAnalyses());
    } finally {
      setIsHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  const handleChangeLanguage = (lang: PreferredLanguage) => {
    const updated = repository.updateUserProfile({ preferredLanguage: lang });
    setProfile(updated);
  };

  const handleToggleSavePosition = (projection: Projection) => {
    const isSaved = savedPositions.some(
      (p) => p.projectionId === projection.id
    );
    if (isSaved) {
      repository.removeSavedPosition(projection.id);
    } else {
      repository.savePosition({
        projectionId: projection.id,
        bodyPartId: projection.bodyPartId,
        positionName: projection.positionName,
      });
    }
    setSavedPositions(repository.getSavedPositions());
  };

  const handleSaveAnalysis = async (
    record: Omit<ImageAnalysisRecord, 'id' | 'userId' | 'createdAt'>
  ): Promise<{ record: ImageAnalysisRecord; isDuplicate: boolean }> => {
    const result = await saveAnalysisToHistory(record);
    if (!result.isDuplicate) {
      setSavedAnalyses((prev) => [result.record, ...prev]);
    }
    return result;
  };

  const handleRemoveAnalysis = async (id: string) => {
    await deleteAnalysisFromHistory(id);
    setSavedAnalyses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRemoveSavedPosition = (projectionId: string) => {
    repository.removeSavedPosition(projectionId);
    setSavedPositions(repository.getSavedPositions());
  };

  const handleUpdateProfile = (partial: Partial<UserProfile>) => {
    const updated = repository.updateUserProfile(partial);
    setProfile(updated);
  };

  const handleClearLocalData = async () => {
    repository.clearAllUserData();
    await clearAnalysisHistory();
    setProfile(repository.getUserProfile());
    setSavedPositions([]);
    setSavedAnalyses([]);
    setHistoryError(null);
  };

  return (
    <LanguageProvider
      language={profile.preferredLanguage}
      onChangeLanguage={handleChangeLanguage}
    >
      <RadioGuideShell
        profile={profile}
        savedPositions={savedPositions}
        savedAnalyses={savedAnalyses}
        isHistoryLoading={isHistoryLoading}
        historyError={historyError}
        onRetryLoadHistory={() => void refreshHistory()}
        onToggleSavePosition={handleToggleSavePosition}
        onSaveAnalysis={handleSaveAnalysis}
        onRemoveAnalysis={handleRemoveAnalysis}
        onRemoveSavedPosition={handleRemoveSavedPosition}
        onUpdateProfile={handleUpdateProfile}
        onClearLocalData={handleClearLocalData}
      />
    </LanguageProvider>
  );
}

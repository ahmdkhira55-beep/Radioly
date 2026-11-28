import React from 'react';
import { Brain, ChevronRight, ScanEye, ScanSearch } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';

export type AppScreen =
  | 'home'
  | 'analysis'
  | 'history'
  | 'explorer'
  | 'chat'
  | 'saved'
  | 'profile';

interface HomeViewProps {
  onNavigate: (screen: AppScreen) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const { t, isRtl } = useTranslation();

  const features = [
    {
      id: 'analysis' as const,
      number: '01',
      title: t.home.tool1Title,
      description: t.home.tool1Desc,
      iconBg: 'bg-[#EEF3FD]',
      iconColor: 'text-[#6389E8]',
      Icon: ScanEye,
    },
    {
      id: 'explorer' as const,
      number: '02',
      title: t.home.tool2Title,
      description: t.home.tool2Desc,
      iconBg: 'bg-[#E8F8F5]',
      iconColor: 'text-[#20B8A6]',
      Icon: ScanSearch,
    },
    {
      id: 'chat' as const,
      number: '03',
      title: t.home.tool3Title,
      description: t.home.tool3Desc,
      iconBg: 'bg-[#F1EDFD]',
      iconColor: 'text-[#7C5CFA]',
      Icon: Brain,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Hero Card — matches reference deep navy clinical card */}
      <section
        onClick={() => onNavigate('analysis')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNavigate('analysis');
          }
        }}
        className="relative overflow-hidden rounded-[24px] bg-[#101D30] text-white p-6 sm:p-8 lg:p-10 shadow-[0_14px_34px_-12px_rgba(16,29,48,0.38)] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8A6]"
      >
        {/* Subtle clinical reticle grid backdrop */}
        <svg
          className={`absolute top-0 h-full w-64 opacity-[0.07] pointer-events-none ${
            isRtl ? 'left-0' : 'right-0'
          }`}
          viewBox="0 0 240 200"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="170" cy="100" r="78" stroke="#20B8A6" strokeWidth="1" />
          <circle cx="170" cy="100" r="48" stroke="#6389E8" strokeWidth="1" />
          <path d="M170 10V190M80 100H240" stroke="#FFFFFF" strokeWidth="0.75" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#133A3E] text-[#20B8A6] text-[11px] font-semibold tracking-wider uppercase">
              {t.home.aiPowered}
            </span>
          </div>

          <div className="max-w-xl space-y-2.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-[1.22] [text-wrap:balance]">
              {t.home.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {t.home.heroSubtitle}
            </p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#20B8A6] group-hover:scale-105 transition-transform">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 8V6C4 4.9 4.9 4 6 4H8M16 4H18C19.1 4 20 4.9 20 6V8M20 16V18C20 19.1 19.1 20 18 20H16M8 20H6C4.9 20 4 19.1 4 18V16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path d="M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#20B8A6] transition-transform">
              <span>{t.home.analyzeCta}</span>
              <ChevronRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </span>
          </div>
        </div>
      </section>

      {/* Explore Tools — 3 Primary Feature Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-lg font-bold text-[#101D30] tracking-tight">
            {t.home.exploreTools}
          </h2>
          <span className="text-xs text-[#64748B]">{t.common.tagline}</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3.5 sm:gap-4">
          {features.map((feature) => {
            const Icon = feature.Icon;
            return (
              <button
                key={feature.id}
                type="button"
                onClick={() => onNavigate(feature.id)}
                className="w-full text-start bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-[0_6px_22px_-8px_rgba(16,29,48,0.07)] hover:shadow-[0_10px_28px_-8px_rgba(16,29,48,0.12)] hover:border-slate-300/80 active:scale-[0.99] transition-all flex items-center justify-between gap-4 min-h-[82px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20B8A6]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl ${feature.iconBg} ${feature.iconColor} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-[11px] font-medium text-[#64748B]">
                        {feature.number}
                      </span>
                      <span className="text-[11px] text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <h3 className="text-[15px] sm:text-base font-semibold text-[#101D30] truncate">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#64748B] leading-snug line-clamp-2">
                      {feature.description}
                    </p>
                  </div>
                </div>

                <ChevronRight
                  className={`w-4 h-4 text-slate-400 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Subtle Copyright & Creator Signature Footer */}
      <footer className="pt-5 border-t border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-start">
        <p className="text-[11px] text-[#64748B]">
          {t.credits.copyright}
        </p>
        <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
          <span className="text-[#20B8A6]" aria-hidden="true">
            ✦
          </span>
          <span>{t.credits.designedBy}</span>
          <span className="text-[13px] font-bold text-[#101D30]">
            {t.credits.creatorName}
          </span>
        </p>
      </footer>
    </div>
  );
};

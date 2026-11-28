import React, { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import { AppLanguage } from '../i18n/translations';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'light',
}) => {
  const { language, setLanguage, t, isRtl } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const options: Array<{ code: AppLanguage; label: string; dir: 'ltr' | 'rtl' }> = [
    { code: 'en', label: t.common.english, dir: 'ltr' },
    { code: 'ar', label: t.common.arabic, dir: 'rtl' },
  ];

  const isDark = variant === 'dark';

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={
          isDark
            ? `h-10 px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                open
                  ? 'bg-[#1B2F4B] border-[#20B8A6] text-white'
                  : 'bg-[#13233A] border-slate-700/80 text-slate-100 hover:border-slate-500'
              }`
            : `w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                open
                  ? 'bg-[#101D30] text-white'
                  : 'bg-[#EBF0F7] text-[#101D30] hover:bg-slate-200'
              }`
        }
        aria-label={t.common.selectLanguage}
        aria-expanded={open}
        aria-haspopup="menu"
        title={t.common.selectLanguage}
      >
        <Globe className={`w-4 h-4 ${isDark ? 'text-[#20B8A6]' : ''}`} />
        {isDark && (
          <span>{language === 'ar' ? 'AR' : 'EN'}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute top-12 z-50 w-40 rounded-2xl p-1.5 shadow-[0_12px_32px_-8px_rgba(6,13,24,0.45)] ${
            isDark
              ? 'bg-[#13233A] border border-slate-700/90'
              : 'bg-white border border-slate-200/90'
          } ${isRtl ? 'left-0' : 'right-0'}`}
        >
          {options.map((opt) => {
            const selected = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                dir={opt.dir}
                onClick={() => {
                  setLanguage(opt.code);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors min-h-[40px] ${
                  isDark
                    ? selected
                      ? 'bg-[#163644] text-[#20B8A6]'
                      : 'text-slate-200 hover:bg-[#1B2F4B]'
                    : selected
                      ? 'bg-[#E8F8F5] text-[#0F8C7D]'
                      : 'text-[#101D30] hover:bg-[#F5F8FC]'
                }`}
              >
                <span>{opt.label}</span>
                {selected && <Check className="w-3.5 h-3.5 text-[#20B8A6] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

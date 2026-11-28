import React, { createContext, useContext, useEffect } from 'react';
import { AppLanguage, TRANSLATIONS, Translations } from './translations';

interface LanguageContextValue {
  language: AppLanguage;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  t: Translations;
  setLanguage: (lang: AppLanguage) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface LanguageProviderProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  language,
  onChangeLanguage,
  children,
}) => {
  const isRtl = language === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir,
        isRtl,
        t: TRANSLATIONS[language],
        setLanguage: onChangeLanguage,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return ctx;
}

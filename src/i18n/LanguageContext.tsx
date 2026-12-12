import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { en } from './en';
import { fa } from './fa';
import { Language, Translations } from './types';

interface LanguageContextValue {
  language: Language;
  isRtl: boolean;
  t: Translations;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'luc_qeshm_lang';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'fa' || paramLang === 'en') return paramLang;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fa' || saved === 'en') return saved;
    return 'en';
  });

  useEffect(() => {
    const isRtl = language === 'fa';
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    window.localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const isRtl = language === 'fa';
    return {
      language,
      isRtl,
      t: isRtl ? fa : en,
      setLanguage: (lang: Language) => setLanguageState(lang),
      toggleLanguage: () => setLanguageState((prev) => (prev === 'en' ? 'fa' : 'en')),
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

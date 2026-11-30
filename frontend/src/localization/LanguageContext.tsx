import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLanguage } from '../types';
import { en } from './en';
import { ta } from './ta';
import { hi } from './hi';
import { te } from './te';
import { kn } from './kn';
import { bn } from './bn';

const translations: Record<SupportedLanguage, typeof en> = { en, ta, hi, te, kn, bn };

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: typeof en;
  translateCategory: (category: string) => string;
  translateStatus: (status: string) => string;
  translateSeverity: (severity: string) => string;
  formatDate: (dateStr: string) => string;
  interpolate: (template: string, params: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: en,
  translateCategory: (c) => c,
  translateStatus: (s) => s,
  translateSeverity: (s) => s,
  formatDate: (d) => d,
  interpolate: (t) => t,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('roadguard_lang');
    return (saved as SupportedLanguage) || 'en';
  });

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('roadguard_lang', lang);
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const activeDict = translations[language] || en;

  const translateCategory = (cat: string): string => {
    if (!cat) return '';
    const key = cat as keyof typeof activeDict.categories;
    return activeDict.categories[key] || cat;
  };

  const translateStatus = (status: string): string => {
    if (!status) return '';
    const key = status as keyof typeof activeDict.status;
    return activeDict.status[key] || status;
  };

  const translateSeverity = (sev: string): string => {
    if (!sev) return '';
    const key = sev as keyof typeof activeDict.severity;
    return activeDict.severity[key] || sev;
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split(' ');
      const datePart = parts[0];
      const timePart = parts[1] || '';
      const d = new Date(datePart);
      if (isNaN(d.getTime())) return dateStr;

      const localeMap: Record<SupportedLanguage, string> = {
        en: 'en-IN',
        ta: 'ta-IN',
        hi: 'hi-IN',
        te: 'te-IN',
        kn: 'kn-IN',
        bn: 'bn-IN',
      };
      const formattedDate = new Intl.DateTimeFormat(localeMap[language] || 'en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(d);

      return timePart ? `${formattedDate} ${timePart}` : formattedDate;
    } catch {
      return dateStr;
    }
  };

  const interpolate = (template: string, params: Record<string, string | number>): string => {
    if (!template) return '';
    return Object.entries(params).reduce((str, [k, v]) => {
      return str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }, template);
  };

  const value = {
    language,
    setLanguage,
    t: activeDict,
    translateCategory,
    translateStatus,
    translateSeverity,
    formatDate,
    interpolate,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);

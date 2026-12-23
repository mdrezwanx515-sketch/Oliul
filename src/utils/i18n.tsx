import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'bn' | 'en';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
  t: (bnText: string, enText: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'bn',
  setLang: () => {},
  toggleLang: () => {},
  t: (bnText) => bnText,
});

function readInitialLang(): AppLanguage {
  try {
    const saved = window.localStorage.getItem('dfh_lang');
    return saved === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn';
  }
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(readInitialLang);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem('dfh_lang', next);
    } catch {
      // Ignore storage error
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = lang === 'en' ? 'en' : 'bn';
    } catch {
      // Ignore DOM error
    }
  }, [lang]);

  const toggleLang = () => setLang(lang === 'bn' ? 'en' : 'bn');
  const t = (bnText: string, enText: string) => (lang === 'en' ? enText : bnText);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}

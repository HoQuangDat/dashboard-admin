import { createContext, useContext, useState, useEffect } from 'react';

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'vi');
  const toggleLang = () => {
    const next = lang === 'vi' ? 'en' : 'vi';
    localStorage.setItem('lang', next);
    setLang(next);
  };
  return (
    <LangContext.Provider value={{ lang, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);

import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import { content } from "./content";

const LanguageContext = createContext(null);
const key = "percival.language";

function savedLanguage() {
  try {
    return localStorage.getItem(key) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(savedLanguage);
  useLayoutEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "zh-CN";
  }, [language]);
  useEffect(() => {
    const sync = event => {
      if (event.key === key || event.key === null) setLanguage(savedLanguage());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function selectLanguage(next) {
    setLanguage(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Reading can continue in the selected language when storage is unavailable.
    }
  }
  return <LanguageContext.Provider value={{ language, copy: content[language], selectLanguage }}>
    {children}
  </LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);

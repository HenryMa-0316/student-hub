"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Language = "zh" | "en";

type ActivityLanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const ActivityLanguageContext = createContext<ActivityLanguageContextValue | null>(
  null,
);

export function ActivityLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("activity-language");
    if (savedLanguage === "zh" || savedLanguage === "en") {
      setLanguageState(savedLanguage);
    } else {
      window.localStorage.setItem("activity-language", "en");
      setLanguageState("en");
    }
  }, []);

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem("activity-language", nextLanguage);
  };

  return (
    <ActivityLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </ActivityLanguageContext.Provider>
  );
}

export function useActivityLanguage() {
  const context = useContext(ActivityLanguageContext);
  if (!context) {
    throw new Error(
      "useActivityLanguage must be used within ActivityLanguageProvider",
    );
  }
  return context;
}

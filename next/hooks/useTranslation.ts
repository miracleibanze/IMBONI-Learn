"use client";

// hooks/useTranslation.ts
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import enLanguage from "@/languages/en.json";
import frLanguage from "@/languages/fr.json";
import swLanguage from "@/languages/sw.json";
import arLanguage from "@/languages/ar.json";
import kinLanguage from "@/languages/kin.json";

const languages: { [key: string]: any } = {
  en: enLanguage,
  fr: frLanguage,
  sw: swLanguage,
  ar: arLanguage,
  kin: kinLanguage,
};

export const useTranslation = (namespace?: string) => {
  const currentLanguage = useSelector(
    (state: RootState) => state.language.currentLanguage
  );

  const t = (key: string, params?: Record<string, string>): string => {
    let message: any = languages[currentLanguage] || languages.en;

    if (namespace && message && namespace in message) {
      message = message[namespace];
    }

    const keys = key.split(".");
    for (const k of keys) {
      if (message && typeof message === "object" && k in message) {
        message = message[k];
      } else {
        // Fallback to English only for missing key
        let fallback: any = languages.en;
        if (namespace && fallback && namespace in fallback) {
          fallback = fallback[namespace];
        }
        message = fallback[keys.join(".")] || key;
        break;
      }
    }

    if (params && typeof message === "string") {
      Object.keys(params).forEach((param) => {
        message = message.replace(`{${param}}`, params[param]);
      });
    }

    return message || key;
  };

  return { t, currentLanguage };
};

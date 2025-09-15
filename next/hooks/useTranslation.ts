"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import enLanguage from "@/languages/en.json";
import frLanguage from "@/languages/fr.json";
import swLanguage from "@/languages/sw.json";
import arLanguage from "@/languages/ar.json";
import kinLanguage from "@/languages/kin.json"; // fixed alias path

const languages: Record<string, any> = {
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

  const t = (
    key: string,
    params?: Record<string, string>
  ): string | string[] => {
    let message: any = languages[currentLanguage] || languages.en;

    // Step 1: narrow to namespace
    if (namespace && message && namespace in message) {
      message = message[namespace];
    }

    // Step 2: traverse the keys
    const keys = key.split(".");
    for (const k of keys) {
      if (message && typeof message === "object" && k in message) {
        message = message[k];
      } else {
        // fallback to English
        let fallback: any = languages.en;
        if (namespace && fallback && namespace in fallback) {
          fallback = fallback[namespace];
        }
        message = fallback[keys.join(".")] || key;
        break;
      }
    }

    // ✅ Return array directly if translation is an array
    if (Array.isArray(message)) return message;

    // Step 3: replace params in string
    if (params && typeof message === "string") {
      Object.keys(params).forEach((param) => {
        message = message.replace(`{${param}}`, params[param]);
      });
    }

    return message || key;
  };

  return { t, currentLanguage };
};

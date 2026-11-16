"use client";

import { SideBarBackgounds } from "@/features/constants";
import { useTranslation } from "@/hooks/useTranslation";
import themePresets, { ThemeName } from "@/lib/ThemePresets";
import { FC, useState } from "react";
import { Check, ChevronRight, Languages, Moon, Sun } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { setLanguage } from "@/redux/slices/languageSlice";
import { updateUserPreferences } from "@/redux/slices/userSlice";
import { AppDispatch, RootState } from "@/redux/store";

interface PreferencesPopupProps {
  closePopup: () => void;
}

const PreferencesPopup: FC<PreferencesPopupProps> = ({ closePopup }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const { currentLanguage } = useSelector((state: RootState) => state.language);
  const { data: session, update: updateSession } = useSession();
  const { t } = useTranslation("Settings");
  const currentTheme =
    user?.preferredColorScheme || session?.user?.preferredColorScheme;
  const [theme, setTheme] = useState<string>(
    typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark")
      ? "dark"
      : "light"
  );
  const [preferenceError, setPreferenceError] = useState<string | null>(null);
  const languageOptions = [
    { code: "en", name: "English" },
    { code: "fr", name: "Français" },
    { code: "kin", name: "Kinyarwanda" },
    { code: "sw", name: "Kiswahili" },
    { code: "ar", name: "العربية" },
  ];

  const savePreference = async (updates: {
    language?: string;
    preferredTheme?: string;
    preferredColorScheme?: string;
    preferredSidebarBg?: string;
  }) => {
    if (!session?.user) {
      setPreferenceError("Sign in to save preferences.");
      return false;
    }

    setPreferenceError(null);
    try {
      const savedUser = await dispatch(
        updateUserPreferences(updates)
      ).unwrap();
      const savedPreferences = {
        language: savedUser.language,
        preferredTheme: savedUser.preferredTheme,
        preferredColorScheme: savedUser.preferredColorScheme,
        preferredSidebarBg: savedUser.preferredSidebarBg,
      };
      try {
        await updateSession(savedPreferences);
      } catch (error) {
        console.warn("Preferences were saved, but the session did not refresh:", error);
      }
      if (updates.language) dispatch(setLanguage(updates.language));
      return true;
    } catch (error) {
      setPreferenceError(
        typeof error === "string" ? error : "Unable to save preferences."
      );
      return false;
    }
  };

  const handleLanguageChange = (langCode: string) => {
    void savePreference({ language: langCode });
  };

  const handlePreferredTheme = async (theme: string) => {
    const selectedTheme = themePresets[theme as ThemeName];
    if (
      selectedTheme &&
      (await savePreference({ preferredColorScheme: theme }))
    ) {
      Object.entries(selectedTheme).forEach(([key, value]) => {
        document.documentElement.style.setProperty(key, value as string);
      });
    }
  };

  const handleChooseSidebarBg = (code: string) => {
    void savePreference({ preferredSidebarBg: code });
  };

  const toggleTheme = async (themeMode: string) => {
    if (await savePreference({ preferredTheme: themeMode })) {
      const root = document.documentElement;
      if (themeMode === "dark" && !root.classList.contains("dark")) {
        root.classList.add("dark");
        setTheme("dark");
      } else if (themeMode === "light" && root.classList.contains("dark")) {
        root.classList.remove("dark");
        setTheme("light");
      }
    }
  };

  return (
    <div className="absolute md:right-80 right-0 top-full w-80 max-[400px]:w-full bg-white dark:bg-darkPrimary border border-zinc-400 translate-y-[5rem] shadow-md rounded-s-md z-50 px-3 py-3 flex flex-col gap-2 overflow-y-auto overflow-x-visible max-h-[calc(100vh-135px)] max-sm:w-full">
      {/* Close button - only for small screens */}
      <button
        onClick={closePopup}
        className="flex-0 mb-3 ml-auto px-3 py-1 rounded bg-gray-200 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700 flex items-center gap-1"
      >
        <ChevronRight />
      </button>
      {preferenceError && (
        <p role="alert" className="text-sm text-red-600">
          {preferenceError}
        </p>
      )}

      {/* Language Switcher Section - Add this */}
      <div className="py-3 mt-2">
        <div className="flex items-center gap-2 mb-2">
          <Languages size={18} />
          <span className="font-semibold text-sm">{t("language")}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {languageOptions.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`flex items-center gap-2 p-2 rounded text-sm ${
                currentLanguage === lang.code
                  ? "bg-primary text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              <span>{lang.name}</span>
              {currentLanguage === lang.code && (
                <Check size={16} className="ml-auto" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-zinc-300 dark:border-white/20 py-3 flex items-center justify-between dark:text-white">
        <div className="flex items-center gap-2">
          <Moon size={18} />
          <span className="font-semibold text-sm">{t("darkMode")}</span>
        </div>
        <button
          onClick={() => toggleTheme(theme === "light" ? "dark" : "light")}
          className="p-1.5 rounded-full bg-zinc-100 dark:bg-white/5 border border-black/70 dark:border-white/50"
          aria-label={t("toggleDarkMode")}
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </div>

      <div className="border-t border-zinc-300 dark:border-white/20 space-y-2 mb-2 pt-3">
        <span className="font-semibold text-sm">{t("colorScheme")}</span>
        <div className="flex gap-2">
          {Object.keys(themePresets).map((themeKey) => (
            <button
              key={themeKey}
              onClick={() => handlePreferredTheme(themeKey as ThemeName)}
              className={`h-7 w-7 rounded-full font-bold border-2 text-white flex-center`}
              style={{
                backgroundColor:
                  themePresets[themeKey as ThemeName]["--color-primary"],
              }}
            >
              {currentTheme === themeKey && <Check size={18} />}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-zinc-300 dark:border-white/20 space-y-2 mb-2 pt-3">
        <div className="font-semibold text-sm">{t("sidebarBackground")}</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {SideBarBackgounds.map((element, index) => {
            const isSelected = user?.preferredSidebarBg === element.code;
            return (
              <div
                key={element.name + index}
                className={`relative rounded-lg overflow-hidden cursor-pointer ring-2 transition-all duration-200 ${
                  isSelected
                    ? "ring-primary scale-105"
                    : "ring-transparent hover:ring-gray-400"
                }`}
                onClick={() => handleChooseSidebarBg(element.code)}
              >
                <Image
                  src={element.image}
                  alt={element.name}
                  className="w-full h-24 object-cover object-center"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white text-sm font-semibold opacity-0 hover:opacity-100 transition">
                  {element.name}
                </div>
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-primary text-white rounded-full p-1">
                    <Check size={16} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {user?.preferredSidebarBg && (
          <button
            onClick={() => handleChooseSidebarBg("")}
            className="mt-2 px-3 py-1 text-sm bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-800 transition"
          >
            {t("resetSidebarBackground")}
          </button>
        )}
      </div>
    </div>
  );
};

export default PreferencesPopup;

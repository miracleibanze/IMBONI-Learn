"use client";

// redux/slices/languageSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface LanguageState {
  currentLanguage: string;
  availableLanguages: string[];
}

const initialState: LanguageState = {
  currentLanguage: "en",
  availableLanguages: ["en", "fr", "sw", "ar", "kin"],
};

const languageSlice = createSlice({
  name: "language",
  initialState,
  reducers: {
    setLanguage: (state, action: PayloadAction<string>) => {
      if (state.availableLanguages.includes(action.payload)) {
        state.currentLanguage = action.payload;

        // Also update in localStorage for persistence
        if (typeof window !== "undefined") {
          localStorage.setItem("preferredLanguage", action.payload);
        }
      }
    },
    initializeLanguage: (state, action: PayloadAction<string>) => {
      // Set language based on the provided value
      if (state.availableLanguages.includes(action.payload)) {
        state.currentLanguage = action.payload;

        // Also update in localStorage for persistence
        if (typeof window !== "undefined") {
          localStorage.setItem("preferredLanguage", action.payload);
        }
      }
    },
  },
});

export const { setLanguage, initializeLanguage } = languageSlice.actions;
export default languageSlice.reducer;

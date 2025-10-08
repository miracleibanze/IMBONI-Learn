"use client";

import { FC, useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  Moon,
  Sun,
  LogOut,
  Shield,
  Settings,
  UserIcon,
  UserSquare2,
  Check,
  Languages,
  Settings2,
  ChevronRight, // Add this icon
} from "lucide-react";
import { useRouter } from "next/navigation";
import themePresets, { ThemeName } from "@/lib/ThemePresets";
import { useDispatch, useSelector } from "react-redux";
import { updateUserField } from "@/redux/slices/userSlice";
import Image from "next/image";
import { AppDispatch, RootState } from "@/redux/store";
import { SideBarBackgounds } from "@/features/constants";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation"; // Import translation hook
import { setLanguage } from "@/redux/slices/languageSlice"; // Import language action
import PreferencesPopup from "@/components/dashboard/PreferencesPopup";

interface Props {
  closePopup: () => void;
  showPreferences: () => void;
}

const SettingsPopup: FC<Props> = ({ closePopup, showPreferences }) => {
  const { data: session } = useSession();
  const { user } = useSelector((state: RootState) => state.user);
  const { t } = useTranslation("Settings");

  const handleLogout = async () => {
    try {
      await signOut({ callbackUrl: "/login" });
    } catch (error) {
      // console.log("🚨 Error during logout:", error);
    } finally {
      closePopup();
    }
  };

  return (
    <>
      <div className="w-full relative flex gap-2 px-3">
        {session?.user?.picture ? (
          <Image
            src={session.user.picture}
            width={200}
            height={200}
            alt={session.user.name || "profile"}
            className="w-[5rem] h-[6rem] object-cover"
          />
        ) : session?.user?.name ? (
          <div className="w-[5rem] h-[6rem] flex items-center justify-center rounded-md bg-primary text-white font-semibold text-2xl">
            {session.user.name.charAt(0).toUpperCase()}
          </div>
        ) : (
          <UserSquare2 className="w-[5rem] h-[6rem] text-gray-400" />
        )}
        <div className="w-full flex-1 p-2 leading-tight">
          <div className="body-2 font-semibold leading-tight">
            {session?.user ? session?.user.name : t("Common.loading")}
          </div>
          <div className="body-2">{session?.user && session?.user.email}</div>
          <button className="button text-[12px] rounded-lg bg-lightPrimary text-white px-2 !py-1 capitalize">
            {session?.user && t(session.user.role.toLowerCase())}
          </button>
        </div>
      </div>
      <div className="w-full flex-1 mb-6 pb-[4rem] overflow-y-auto scroll-design px-3">
        <div className="border-t border-zinc-300 dark:border-white/20 pt-3">
          <button
            onClick={showPreferences}
            className="w-full flex items-center gap-2 p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-left text-sm justify-between"
          >
            <span className="flex gap-2">
              <Settings2 size={18} /> {t("preferences")}{" "}
            </span>
            <span>
              <ChevronRight />
            </span>
          </button>
          <Link href={`/iLearn/profile/${session?.user.username}`}>
            <button
              onClick={() => {
                closePopup();
              }}
              className="w-full flex items-center gap-2 p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-left text-sm"
            >
              <UserIcon size={18} /> {t("viewProfile")}
            </button>
          </Link>
          <Link href={"/iLearn/security"}>
            <button
              onClick={() => {
                closePopup();
              }}
              className="w-full flex items-center gap-2 p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-left text-sm"
            >
              <Shield size={18} /> {t("securityPrivacy")}
            </button>
          </Link>
          <Link href={"/iLearn/setting"}>
            <button
              onClick={() => {
                closePopup();
              }}
              className="w-full flex items-center gap-2 p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-left text-sm"
            >
              <Settings size={18} /> {t("generalSettings")}
            </button>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 p-2 rounded hover:bg-red-100 dark:hover:bg-red-900 text-left text-sm text-red-600 dark:text-red-400"
          >
            <LogOut size={18} /> {t("logout")}
          </button>
        </div>
      </div>
    </>
  );
};

export default SettingsPopup;

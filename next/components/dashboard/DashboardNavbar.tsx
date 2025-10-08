"use client";

import { signOut, useSession } from "next-auth/react";
import {
  Bell,
  ChevronLeft,
  Search,
  SidebarClose,
  SidebarOpen,
  UserCircle,
} from "lucide-react";
import React, { FC, useEffect, useRef, useState } from "react";
import useFormattedPathSegment from "@/features/useFormattedPathSegment";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { toggleNavigation } from "@/redux/slices/navigationSlice";
import { AppDispatch, RootState } from "@/redux/store";
import SettingsPopup from "@/components/dashboard/SettingPopup";
import NotificationPopup from "@/components/dashboard/NotificationPopup";
import { silenceAllNotifications } from "@/redux/slices/NotificationsSlice";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import PreferencesPopup from "@/components/dashboard/PreferencesPopup";

const DashboardNavbar: FC<{ left?: number }> = ({ left }) => {
  const { t } = useTranslation("Dashboard");
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const notifications = useSelector((state: RootState) => state.notifications);
  const { isOpenNavigation } = useSelector(
    (state: RootState) => state.navigation
  );
  const { data: session, status } = useSession();

  const searchingRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const settingsButtonRef = useRef<HTMLDivElement | null>(null);
  const notificationButtonRef = useRef<HTMLDivElement | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [showPreferences, setShowPreferences] = useState(false);

  const [title, setTitle] = useState(() =>
    session?.user.role && status === "authenticated"
      ? useFormattedPathSegment(session?.user.role, pathname)
      : ""
  );
  const [notificationToRead, setNotificationToRead] = useState<boolean>(false);
  const [searchingText, setSearchingText] = useState<string>("");
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const toggleSearching = () => setIsSearching(!isSearching);

  const [isSettingWindowBoxOpen, setIsSettingWindowBoxOpen] =
    useState<boolean>(false);
  const [isNotificationWindowBoxOpen, setIsNotificationWindowBoxOpen] =
    useState<boolean>(false);

  const handleSearchSubmit = () => {
    if (searchingText.trim()) {
      router.push(
        `/iLearn/search?q=${encodeURIComponent(searchingText.trim())}`
      );
      setIsSearching(false);
    }
  };

  // --- handlers
  const toggleSettingWindowBox = (e?: React.MouseEvent) => {
    e?.stopPropagation(); // <— prevent bubbling to document
    setIsSettingWindowBoxOpen((prev) => !prev);
    setShowPreferences(false);
  };

  const toggleNotificationWindowBox = (e?: React.MouseEvent) => {
    e?.stopPropagation(); // <— prevent bubbling to document
    setIsNotificationWindowBoxOpen((prev) => !prev);
    dispatch(silenceAllNotifications());
  };

  // --- outside click listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // SETTINGS POPUP
      if (
        isSettingWindowBoxOpen &&
        settingsRef.current &&
        !settingsRef.current.contains(target) &&
        settingsButtonRef.current &&
        !settingsButtonRef.current.contains(target)
      ) {
        setIsSettingWindowBoxOpen(false);
      }

      // NOTIFICATION POPUP
      if (
        isNotificationWindowBoxOpen &&
        notificationRef.current &&
        !notificationRef.current.contains(target) &&
        notificationButtonRef.current &&
        !notificationButtonRef.current.contains(target)
      ) {
        setIsNotificationWindowBoxOpen(false);
      }

      // SEARCH
      if (
        isSearching &&
        searchingRef.current &&
        !searchingRef.current.contains(target)
      ) {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
    }, 50);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSettingWindowBoxOpen, isNotificationWindowBoxOpen, isSearching]);

  useEffect(() => {
    setNotificationToRead(
      !(notifications.silent || isNotificationWindowBoxOpen)
    );
  }, [notifications.silent, isNotificationWindowBoxOpen]);
  useEffect(() => {
    setTitle(() =>
      session?.user.role
        ? useFormattedPathSegment(session?.user.role, pathname)
        : ""
    );
  }, [pathname, status]);

  const [showPopup, setShowPopup] = useState<boolean>(false);

  const suggestions = [
    {
      label: () => t("search.allResults"),
      href: (text: string) => `/iLearn/search?q=${encodeURIComponent(text)}`,
    },
    {
      label: (text: string) => `${t("search.people")}: ${text}`,
      href: (text: string) =>
        `/iLearn/search?q=${encodeURIComponent(text)}&category=people`,
    },
    {
      label: (text: string) => `${t("search.courses")}: ${text}`,
      href: (text: string) =>
        `/iLearn/search?q=${encodeURIComponent(text)}&category=courses`,
    },
    {
      label: () => "🔎 Google",
      href: (text: string) =>
        `https://www.google.com/search?q=${encodeURIComponent(text)}`,
      external: true,
    },
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isSearching || searchingText === "") return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + suggestions.length) % suggestions.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = suggestions[activeIndex];
      const link = chosen.href(searchingText);
      chosen.external && typeof window !== "undefined"
        ? window.open(link, "_blank")
        : router.push(link);
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (!isSearching) setActiveIndex(0);
  }, [isSearching, searchingText]);
  useEffect(() => {
    if (!isSearching && searchingText !== "") setIsSearching(true);
  }, [searchingText]);

  return (
    <nav
      className="border-b border-zinc-300 dark:border-white/50 fixed top-0 right-0 left-0 shadow-md bg-white dark:bg-gray-900 z-50"
      style={{
        paddingLeft: left ? left : 0,
      }}
    >
      <div className="px-4 py-2 flex items-center justify-between max-w-screen-2xl mx-auto">
        {/* Sidebar Toggle */}
        <div
          className={`flex items-center gap-2 capitalize cursor-pointer ${
            isSearching ? "max-sm:hidden" : ""
          }`}
          onClick={() => dispatch(toggleNavigation())}
        >
          {isOpenNavigation ? <SidebarClose /> : <SidebarOpen />}
          <span className="hidden md:inline-block truncate">{title}</span>
        </div>

        {/* Search Input */}
        {isSearching && (
          <div className="sm:hidden">
            <ChevronLeft />
          </div>
        )}
        <div
          ref={searchingRef}
          className="relative w-full max-w-md sm:mx-6 mx-3 max-md:flex-1 max-sm:mr-2"
        >
          <input
            type="search"
            value={searchingText}
            onChange={(e) => setSearchingText(e.target.value)}
            onFocus={() => setIsSearching(true)}
            onKeyDown={handleKeyDown}
            placeholder={t("search.placeholder")}
            className={`w-full px-4 py-2 ${
              isSearching && searchingText !== ""
                ? "rounded-t-md"
                : "rounded-md"
            } border border-zinc-300 dark:border-white/30 bg-inherit text-sm outline-none ${
              !isSearching ? "max-sm:hidden" : ""
            }`}
          />
          <button
            className={`absolute sm:right-3 right-0 top-1/2 transform -translate-y-1/2 sm:text-zinc-500 ${
              isSearching ? "hidden" : ""
            }`}
            onClick={() => setIsSearching((prev) => !prev)}
          >
            <Search />
          </button>

          {/* Suggestions Dropdown */}
          {isSearching && searchingText !== "" && (
            <div className="absolute top-full -translate-y-1 left-0 right-0 bg-white dark:bg-gray-900 shadow-lg border border-t-0 border-zinc-300 dark:border-zinc-600 rounded-b-md overflow-hidden z-10">
              <p className="italic text-zinc-500 dark:text-white/50 text-xs w-full px-2 bg-zinc-100 dark:bg-white/5">
                {t("search.suggestions")}
              </p>
              {suggestions.map((s, idx) => {
                if (idx === 0) return;
                return s.external ? (
                  <a
                    key={idx}
                    href={s.href(searchingText)}
                    target="_blank"
                    className="block text-sm dark:bg-white/5 p-2"
                  >
                    <span
                      className={`w-full flex-1 flex p-1 rounded-sm ${
                        activeIndex === idx
                          ? "bg-zinc-200 dark:bg-gray-900"
                          : "hover:bg-zinc-100 dark:hover:bg-gray-900"
                      }`}
                    >
                      {s.label()}
                    </span>
                  </a>
                ) : (
                  <Link
                    key={idx}
                    href={s.href(searchingText)}
                    className="block text-sm dark:bg-white/5 p-2"
                  >
                    <span
                      className={`w-full flex-1 flex p-1 rounded-sm ${
                        activeIndex === idx
                          ? "bg-zinc-200 dark:bg-gray-900"
                          : "hover:bg-zinc-100 dark:hover:bg-gray-900"
                      }`}
                    >
                      {s.label(searchingText)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Notification + User */}
        <div
          className={`flex items-center gap-2 ${
            isSearching ? "max-sm:hidden" : ""
          }`}
        >
          <div className="relative">
            <div
              className="relative cursor-pointer border-x px-2 h-10 flex items-center border-zinc-400 dark:border-white/50"
              onClick={toggleNotificationWindowBox}
              ref={notificationButtonRef}
            >
              <Bell className={notificationToRead ? "animate-bell" : ""} />
              {notificationToRead && (
                <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-secondary rounded-full overflow-hidden">
                  <div className="w-full h-full animate-pulse bg-lightPrimary" />
                </span>
              )}
            </div>
            <div
              className="max-sm:fixed top-14 right-0 left-[40px]"
              ref={notificationRef}
            >
              {isNotificationWindowBoxOpen && (
                <>
                  <div
                    className="fixed inset-0 bg-gray-900/90 -z-50 top-14"
                    onClick={toggleNotificationWindowBox}
                  />
                  <div className="absolute max-[400px]:right-0 right-4 top-full translate-y-2 sm:translate-x-4 w-80 max-[400px]:w-full bg-white dark:bg-darkPrimary border border-zinc-400 shadow-md rounded-md z-50 py-3 popupHeight overflow-y-auto overflow-x-hidden">
                    <NotificationPopup
                      handleCancelChanges={() =>
                        setIsNotificationWindowBoxOpen(false)
                      }
                      closePopup={toggleNotificationWindowBox}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="relative">
            <div
              ref={settingsButtonRef}
              className="cursor-pointer flex items-center gap-2 min-w-max relative"
              onClick={toggleSettingWindowBox}
            >
              {session?.user?.picture ? (
                <Image
                  src={session.user.picture}
                  alt={session.user.name || "profile"}
                  height={40}
                  width={40}
                  className="w-10 h-10 object-cover rounded-full"
                />
              ) : session?.user?.name ? (
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold">
                  {session.user.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <UserCircle className="w-10 h-10 text-gray-400" />
              )}

              <div className="hidden md:block text-sm">
                <p className="font-semibold leading-none">
                  {session?.user.name}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-300 flex-0">
                  {session?.user.role}
                </p>
              </div>
            </div>

            <div
              ref={settingsRef}
              className="max-sm:fixed top-14 right-0 left-[40px]"
            >
              {isSettingWindowBoxOpen && (
                <>
                  <div
                    className="fixed inset-0 bg-gray-900/90 -z-50 top-14"
                    onClick={toggleSettingWindowBox}
                  />
                  <div className="absolute sm:-right-2 right-0 top-full translate-y-4 w-80 max-[400px]:w-full bg-white dark:bg-darkPrimary border border-zinc-400 shadow-md rounded-s-md z-50 py-3 popupHeight overflow-y-auto overflow-x-visible">
                    <SettingsPopup
                      closePopup={toggleSettingWindowBox}
                      showPreferences={() =>
                        setShowPreferences(!showPreferences)
                      }
                    />
                  </div>

                  {showPreferences && (
                    <PreferencesPopup
                      closePopup={() => setShowPreferences(false)}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default DashboardNavbar;

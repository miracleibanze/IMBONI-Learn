"use client";

import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import useFormattedPathSegment from "@/features/useFormattedPathSegment";
import { useSession } from "next-auth/react";
import React, { FC, useEffect } from "react";
import { redirect, usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchUser } from "@/redux/slices/userSlice";
import Loading from "@/app/loading";
import themePresets, { ThemeName } from "@/lib/ThemePresets";
import {
  addSystemNotification,
  addUnreadMessage,
} from "@/redux/slices/NotificationsSlice";
import { connectSocket, getSocket } from "@/lib/socket";
import { MessageType } from "@/type/MessageType";
import PathWatcher from "@/features/PathWatcher";
import { useTranslation } from "@/hooks/useTranslation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { clearBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";

const DashLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.user);
  const { unreadMessages } = useSelector(
    (state: RootState) => state.notifications
  );
  const { items: breadcrumbs } = useSelector(
    (state: RootState) => state.breadcrumb
  );
  const { t } = useTranslation("Dashboard");

  const title =
    !session?.user.role || status !== "authenticated"
      ? "iLearn"
      : useFormattedPathSegment(session?.user.role, pathname);

  // Update document title
  useEffect(() => {
    document.title = `LearnTech | ${title}`;
  }, [pathname, router, title]);

  useEffect(() => {
    // Clear only the page-level breadcrumbs (items) on each new page
    dispatch(clearBreadcrumbs());
  }, [dispatch, pathname]);

  // Handle authentication + fetch user
  useEffect(() => {
    if (!session?.user && status === "unauthenticated") {
      setTimeout(() => {
        redirect(
          pathname !== "/iLearn"
            ? `/login?callbackUrl=${encodeURIComponent(pathname)}`
            : "/login"
        );
      }, 3000);
    }

    if (status === "authenticated" && session?.user._id) {
      if (!user || user._id !== session.user._id) {
        dispatch(fetchUser());
      }
    }
  }, [session, user, dispatch, pathname]);

  // Apply theme colors
  useEffect(() => {
    const preferred =
      user?.preferredColorScheme ||
      session?.user?.preferredColorScheme ||
      "sky";
    const scheme = themePresets[preferred as ThemeName];
    if (scheme) {
      const root = document.documentElement;
      Object.entries(scheme).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    }
  }, [session?.user?.preferredColorScheme, user?.preferredColorScheme, pathname]);

  useEffect(() => {
    const theme = user?.preferredTheme || session?.user?.preferredTheme;
    if (theme && theme !== "") {
      const root = document.documentElement;
      if (theme === "dark") root.classList.add("dark");
      else root.classList.remove("dark");
    }
  }, [user, session?.user?.preferredTheme]);

  useEffect(() => {
    const needToSave =
      user?.preferredTheme !== session?.user?.preferredTheme ||
      user?.preferredColorScheme !== session?.user?.preferredColorScheme ||
      user?.preferredSidebarBg !== session?.user.preferredSidebarBg ||
      user?.language !== session?.user.language;

    if (needToSave) {
      dispatch(
        addSystemNotification({
          title: t("quickSettingsChangedTitle"),
          message: t("quickSettingsChangedMessage"),
          needComfirm: true,
          tag: "theme",
        })
      );
    }
  }, [user, session?.user]);

  // Socket for messages
  useEffect(() => {
    if (session?.user.role === "admin") return;
    connectSocket();
    const socket = getSocket();
    if (!socket) return;

    const handleMessage = (msg: MessageType) => {
      if (pathname !== "/iLearn/discussions")
        dispatch(addUnreadMessage(msg.courseId));
    };

    socket.on("messageReceived", handleMessage);
    return () => {
      socket.off("messageReceived", handleMessage);
    };
  }, [session?.user?._id, pathname, dispatch]);

  // useEffect(() => {
  //   if (session?.user.role === "admin") return;
  //   if (unreadMessages.length > 0) {
  //     setTimeout(() => {
  //       if (unreadMessages.length > 0 && )
  //         dispatch(
  //           addGeneralNotification({
  //             message: t("unreadMessagesNotification"),
  //             href: "/iLearn/discussions",
  //             tag: "unreadMessages",
  //           })
  //         );
  //     }, 500);
  //   }
  // }, [unreadMessages, dispatch, t]);

  if (status === "loading") return <Loading />;

  const studyRegex = /\/study$/;

  return (
    <>
      {breadcrumbs.length > 0 && <Breadcrumbs />}
      {session?.user.role === "admin" && <PathWatcher />}
      <div
        className={`sm:px-4 px-2 flex flex-col w-full flex-1 ${
          studyRegex.test(pathname) ? "pb-0" : "pb-20"
        } max-sm:pl-[50px] ${breadcrumbs.length > 0 ? "pt-2" : "pt-20"}`}
      >
        {children}
      </div>
    </>
  );
};

export default DashLayout;

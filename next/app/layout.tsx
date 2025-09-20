"use client";

import { usePathname } from "next/navigation";
import "./globals.css";
import dynamic from "next/dynamic";

const Navbar = dynamic(() => import("@components/Navbar"), {
  loading: () => (
    <div className="py-1 px-3">
      <div
        className={`w-full h-6 dark:bg-white/50 rounded-md bg-zinc-300 mt-2 skeleton-shimmer`}
      />
    </div>
  ),
});

const Sidebar = dynamic(() => import("@components/Sidebar"), {
  loading: () => (
    <div className="w-full bg-lightPrimary dark:bg-darkPrimary text-white h-screen py-4 flex flex-col justify-between dark:border-r border-white/50 transition-all duration-300 ease-in-out absolute sm:relative z-[999] max-w-56 max-md:hidden">
      Loading...
    </div>
  ),
});

import { Provider } from "react-redux";
import { AppDispatch, store } from "@redux/store";
import { SessionProvider, useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@redux/store";
import {
  setNavigationState,
  toggleNavigation,
} from "@redux/slices/navigationSlice";
import React, { FC, useEffect } from "react";
import { initializeLanguage } from "@redux/slices/languageSlice";

const RootLayout: FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  return (
    <html lang="en">
      <head>
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css"
          rel="stylesheet"
        />
        <meta
          name="description"
          content="ImboniLearn is a next-gen online learning platform with professional courses, quizzes, and interactive learning tools."
        />

        {/* Open Graph */}
        <meta
          property="og:title"
          content="ImboniLearn - Learn Smarter, Faster"
        />
        <meta
          property="og:description"
          content="ImboniLearn is a next-gen online learning platform with professional courses, quizzes, and interactive learning tools."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://imboni-learn.vercel.app/" />
        <meta
          property="og:image"
          content="https://imboni-learn.vercel.app/thumbnail.png"
        />
        <meta property="og:site_name" content="ImboniLearn" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="ImboniLearn - Learn Smarter, Faster"
        />
        <meta
          name="twitter:description"
          content="ImboniLearn is a next-gen online learning platform with professional courses, quizzes, and interactive learning tools."
        />
        <meta
          name="twitter:image"
          content="https://imboni-learn.vercel.app/thumbnail.png"
        />
        <meta
          property="twitter:url"
          content="https://imboni-learn.vercel.app/"
        />
        <meta name="twitter:site" content="@ImboniLearn" />
        <meta name="twitter:creator" content="@ImboniLearn" />
      </head>
      <body
        className={`w-full ${
          !pathname.startsWith("/iLearn")
            ? "!bg-gray-900 !text-white"
            : "dark:bg-white/5/90 bg-zinc-100 dark:bg-gray-900 text-black dark:text-zinc-200 mx-auto"
        }`}
      >
        <Provider store={store}>
          <SessionProvider>
            <MainLayout>{children}</MainLayout>
          </SessionProvider>
        </Provider>
      </body>
    </html>
  );
};

const MainLayout: FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { isOpenNavigation, navbarBack, notification } = useSelector(
    (state: RootState) => state.navigation
  );
  const { coursesToEnroll, myCourses } = useSelector(
    (state: RootState) => state.courses
  );

  const { data: session, status } = useSession();

  const navbarPaths = [
    "/",
    "/challenges&Hackathons",
    "/about",
    "/contact",
    "/education-institutions",
  ];
  const showNavbar = navbarPaths.includes(pathname);
  const showSidebar = pathname.startsWith("/iLearn");
  const isStart = !pathname.startsWith("/iLearn");

  const handleToggleSidebar = () => {
    dispatch(toggleNavigation());
  };

  useEffect(() => {
    const initializeAppLanguage = () => {
      let langToSet = "en"; // Default fallback

      // Check if we're on a dashboard path and user is authenticated
      if (pathname.startsWith("/iLearn") && session?.user?.language) {
        // Use the language from user session
        langToSet = session.user.language;
      } else {
        // Try to get language from localStorage
        if (typeof window !== "undefined") {
          const savedLanguage = localStorage.getItem("preferredLanguage");
          if (savedLanguage) {
            langToSet = savedLanguage;
          } else {
            // Fallback to browser language
            const browserLanguage = navigator.language.split("-")[0];
            if (
              browserLanguage &&
              ["en", "fr", "sw", "ar"].includes(browserLanguage)
            ) {
              langToSet = browserLanguage;
            }
          }
        }
      }

      // Dispatch the action with the determined language
      dispatch(initializeLanguage(langToSet));
    };

    initializeAppLanguage();
  }, [dispatch, pathname, session?.user?.language]);

  const handleLinkClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      dispatch(setNavigationState(false));
    }
  };

  return (
    <div
      className={`w-full ${
        isStart
          ? "!bg-gray-900 !text-white"
          : "flex dark:bg-gray-900 bg-zinc-100 "
      }`}
    >
      {showNavbar && <Navbar user={session?.user?.name} />}
      {showSidebar && (
        <Sidebar
          {...{
            status,
            isOpenNavigation,
            handleToggleSidebar,
            handleLinkClick,
            navbarBack,
          }}
        />
      )}
      <div
        className={`flex-1 relative max-w-screen-2xl mx-auto h-full flex flex-col ${
          showNavbar ? "pt-16" : ""
        } w-full overflow-x-hidden ${
          !showSidebar ? "min-h-full" : "min-h-screen"
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default RootLayout;

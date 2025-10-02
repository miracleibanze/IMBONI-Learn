"use client";

import { FC, useEffect, useState } from "react";
import { navLinks } from "@/features/constants";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { scrollToSection } from "@/redux/slices/refsSlice";
import Link from "next/link";
import { AppDispatch } from "@/redux/store";
import { useTranslation } from "@/hooks/useTranslation";

const Navbar: FC<{ user?: string }> = ({ user }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [openNavigation, setOpenNavigation] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation("Navbar");

  ////////////////////////////
  useEffect(() => {
    setOpenNavigation(false);
  }, [pathname]);

  ///////////////////////////
  const handleScroll = (
    section: "about" | "features" | "courses" | "pricing"
  ) => {
    dispatch(scrollToSection(section));
  };

  return (
    <div className="w-full bg-gradient-to-br from-sky-700 to-indigo-700 fixed top-0 z-[9990] border-b border-white/50">
      <nav className="w-full flex justify-between items-center px-4 text-white h-14 max-w-screen-2xl mx-auto">
        <Image
          src="/logo.png"
          alt="logo"
          width={300}
          height={150}
          className="h-14 w-auto"
        />

        {openNavigation && (
          <div
            className="fixed inset-0 lg:hidden"
            onClick={() => setOpenNavigation(false)}
          />
        )}

        <div className="flex items-center h-full p-2">
          <ul
            className={`flex flex-1 space-x-2 lg:justify-end max-lg:py-24 h-full items-center max-lg:flex-col lg:relative fixed max-lg:bg-green-600 max-lg:text-white ${
              openNavigation
                ? "max-lg:navbar-mobile max-lg:pb-16 max-lg:overflow-y-auto"
                : "max-lg:hidden"
            }`}
          >
            {navLinks.map((item, index) => (
              <li
                key={item.link + index}
                className="flex-center max-lg:w-full flex body-2 relative lg:px-3 px-5 border-black/70 flex-1 h-full hover:bg-white/30 duration-300 rounded-md items-center max-lg:text-white text-left whitespace-nowrap"
                onClick={() => {
                  setOpenNavigation(false);
                  switch (item.link) {
                    case "about":
                      handleScroll("about");
                      break;
                    case "features":
                      handleScroll("features");
                      break;
                    case "courses":
                      handleScroll("courses");
                      break;
                    case "pricing":
                      handleScroll("pricing");
                      break;
                    default:
                      router.push(item.link);
                      break;
                  }
                }}
              >
                {t(`links.${item.link.toLowerCase()}`)}
              </li>
            ))}

            <Link href="/login" className="h-10">
              <button className="button h-10 lg:flex items-center ml-2 bg-zinc-300 hover:scale-105 text-black hover:bg-sky-400 duration-300 rounded-md px-4 py-2">
                {t("loginRegister")}
              </button>
            </Link>

            {/* Close (X) */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="lg:hidden h-10 w-10 absolute top-4 right-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              onClick={() => setOpenNavigation(false)}
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </ul>

          {/* Burger menu */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="w-10 h-10 lg:hidden"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            onClick={() => setOpenNavigation(true)}
          >
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;

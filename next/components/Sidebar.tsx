"use client";

import React, { FC, useEffect, useRef, useState } from "react";
import { Crown } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import getLinks from "@/features/SidebarLinks";
import { SideBarBackgounds } from "@/features/constants";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setNavigationState } from "@/redux/slices/navigationSlice";
import { logoEyeImage } from "@/assets";
import { useTranslation } from "@/hooks/useTranslation";
import dynamic from "next/dynamic";

const DashboardNavbar = dynamic(
  () => import("@/components/dashboard/DashboardNavbar"),
  {
    loading: () => (
      <div className="fixed top-0 right-0 left-0 h-12 backdrop-blur-md z-[900]">
        ...
      </div>
    ),
  }
);

interface SidebarProps {
  status?: string;
  isOpenNavigation?: boolean;
  handleToggleSidebar: () => void;
  handleLinkClick?: () => void;
}

const Sidebar: FC<SidebarProps> = ({
  status,
  isOpenNavigation,
  handleToggleSidebar,
  handleLinkClick,
}) => {
  const pathname = usePathname();
  const session = useSession().data;
  const { t: translate } = useTranslation();
  const { user } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsSmallScreen(window.innerWidth < 768);
    }
  }, []);

  const Background = SideBarBackgounds.find(
    (bg) => bg.code === user?.preferredSidebarBg
  );

  const sidebarRef = useRef<HTMLDivElement>(null);
  const isResizing = useRef(false);
  const latestWidth = useRef(200);

  const initialWidth = 200; // full sidebar width
  const iconOnlyWidth = 130; // width to display only icons
  const maxWidth = 3000;

  const [width, setWidth] = useState(initialWidth);
  const [navbarLeft, setNavbarLeft] = useState(width);

  // Auto toggle sidebar for mobile
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.innerWidth < 768 &&
      !isOpenNavigation
    )
      setWidth(0);
  }, [pathname, isOpenNavigation]);

  // Resize handling
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.userSelect = "none";
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isResizing.current && sidebarRef.current) {
      const sidebarLeft = sidebarRef.current.getBoundingClientRect().left;
      const newWidth = Math.max(0, Math.min(e.clientX - sidebarLeft, maxWidth));
      latestWidth.current = newWidth;
      setWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    if (isResizing.current) {
      isResizing.current = false;
      document.body.style.userSelect = "";
    }
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isResizing.current === true) {
        if (navbarLeft > width) setNavbarLeft(width);
      } else {
        setNavbarLeft(width);
      }
      if (width < iconOnlyWidth && isOpenNavigation) {
        dispatch(setNavigationState(false));
      } else if (width >= iconOnlyWidth && !isOpenNavigation) {
        dispatch(setNavigationState(true));
      }

      if (width < iconOnlyWidth) setWidth(isSmallScreen ? 35 : 50);
    }, 50); // 50ms debounce

    return () => clearTimeout(timeout);
  }, [width, isOpenNavigation, dispatch]);

  useEffect(() => {
    const handleResize = () => {
      const isScreenWidthSmall =
        typeof window !== "undefined" && window.innerWidth < 768 ? true : false;

      if (isOpenNavigation) {
        setWidth(initialWidth);
      } else {
        setWidth(isScreenWidthSmall ? 35 : 50);
      }
    };

    // run once on mount
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpenNavigation, initialWidth]);

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black/60 sm:hidden z-[100] ${
          !isOpenNavigation && "hidden"
        }`}
        onClick={handleToggleSidebar}
      />

      <DashboardNavbar
        left={!isSmallScreen ? navbarLeft : !isOpenNavigation ? navbarLeft : 0}
      />
      <aside
        ref={sidebarRef}
        className={`bg-primary dark:bg-darkPrimary text-white h-screen pb-4 flex flex-col justify-between dark:border-r border-white/50 transition-all duration-300 ease-in-out fixed sm:sticky top-0 left-0 sm:z-50 z-[110] overflow-x-hidden `}
        style={{ width }}
      >
        {Background && (
          <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
            <Image
              src={Background.image}
              alt={Background.name}
              className="h-full object-cover object-left"
            />
            <div className="absolute inset-0 bg-opacityPrimary dark:bg-opacityPrimary" />
          </div>
        )}

        {/* Header */}
        <header className="relative overflow-hidden mb-12 border-b border-r border-white/50">
          <Link href="/iLearn" className="relative flex-center">
            {isOpenNavigation ? (
              <Image
                src={"/logo.png"}
                alt="logo"
                width={400}
                height={90}
                className={`${isSmallScreen ? "h-10 my-2" : "h-14"} w-auto ${
                  !isOpenNavigation ? (!isSmallScreen ? "p-2" : "px-1") : ""
                }`}
                priority
              />
            ) : (
              <Image
                src={logoEyeImage}
                alt="logo"
                width={400}
                height={90}
                className={`${isSmallScreen ? "h-10 my-2" : "h-14"} w-auto ${
                  !isOpenNavigation ? (!isSmallScreen ? "p-2" : "px-1") : ""
                }`}
                priority
              />
            )}
            {isOpenNavigation && (
              <div className="absolute left-1/2 w-1/2 translate-x-24 bg-white h-full" />
            )}
          </Link>
        </header>

        {/* Main links */}
        <main className="overflow-hidden flex flex-col overflow-y-auto">
          {status === "authenticated"
            ? getLinks({
                role: session?.user?.role,
                username: session?.user.username,
                pathname: pathname,
                t: translate,
              }).map((link, index) => {
                const isActive =
                  link.path === "/iLearn"
                    ? pathname === "/iLearn"
                    : pathname.startsWith(link.relPath || link.path);

                return (
                  <div
                    key={index}
                    className={
                      index ===
                      getLinks({ role: session?.user?.role, t: translate })
                        .length -
                        1
                        ? "mb-10"
                        : ""
                    }
                  >
                    <Link
                      href={link.path || ""}
                      onClick={handleLinkClick}
                      className={`flex items-center space-x-2 py-2 ${
                        isSmallScreen ? "px-2" : "px-4"
                      } text-sm ${
                        isActive
                          ? `border-l-4 border-secondary bg-lightPrimary dark:bg-primary ${
                              isSmallScreen ? "pl-1" : "pl-3"
                            } text-black`
                          : Background
                          ? "hover:bg-opacityPrimary dark:hover:bg-primary"
                          : "hover:bg-white/20"
                      } relative ${
                        link.hasPopup === true
                          ? pathname === link.path ||
                            pathname.startsWith(link.relPath || link.path)
                            ? ""
                            : "hidden"
                          : ""
                      }`}
                    >
                      <link.icon className="w-5 h-5 flex-shrink-0" />
                      {isOpenNavigation && <span>{link.name}</span>}
                      {index === 0 &&
                        session?.user.subscriptionPlan === "pro" && (
                          <Crown
                            className={`fill-secondary stroke-secondary rotate-45 flex-shrink-0 ${
                              !isOpenNavigation
                                ? "w-4 h-4 absolute top-0 left-1/2 -translate-x-1/2"
                                : "w-6 h-6 -translate-x-1/2 -translate-y-1/3"
                            }`}
                          />
                        )}
                    </Link>

                    {/* Sub-links */}
                    {isOpenNavigation &&
                      link.subLinks &&
                      link.subLinks.length > 0 && (
                        <div className="w-full flex flex-col pl-3 ml-3 border-l border-white/50">
                          {link.subLinks.map((subLink) => (
                            <Link
                              key={subLink.path}
                              href={subLink.path || ""}
                              onClick={handleLinkClick}
                              className={`flex items-center space-x-2 pl-2 py-2 pr-4 text-sm ${
                                pathname.startsWith(subLink.path)
                                  ? "bg-lightPrimary dark:bg-primary text-black"
                                  : Background
                                  ? "hover:bg-opacityPrimary dark:hover:bg-primary"
                                  : "hover:bg-white/20"
                              }`}
                            >
                              {isOpenNavigation && <span>{subLink.name}</span>}
                            </Link>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })
            : Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-8 px-4 bg-white/40 w-full mb-1" />
              ))}
        </main>

        {/* Resizer */}
        <div
          onMouseDown={handleMouseDown}
          className="absolute top-0 right-0 w-1 h-full cursor-ew-resize hover:bg-secondary"
        />
      </aside>
    </>
  );
};

export default Sidebar;

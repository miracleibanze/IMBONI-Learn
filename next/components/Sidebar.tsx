"use client";

import { FC, useEffect, useState } from "react";
import {
  SettingsIcon,
  PowerIcon,
  MoreHorizontal,
  ChevronDownIcon,
  ArrowLeft,
} from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { User } from "next-auth";
import { signOut, useSession } from "next-auth/react";
import getLinks from "@features/SidebarLinks";
import { navbarBackType } from "@redux/slices/navigationSlice";
import { backgroundBulb, backgroundCats, backgroundFuturistic } from "@assets";
import { SideBarBackgounds } from "@features/constants";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";

interface SidebarProps {
  status?: string;
  isOpenNavigation?: boolean;
  handleToggleSidebar: () => void;
  handleLinkClick?: () => void;
  navbarBack: navbarBackType;
}

const Sidebar: FC<SidebarProps> = ({
  status,
  isOpenNavigation,
  handleToggleSidebar,
  handleLinkClick,
  navbarBack,
}) => {
  const pathname = usePathname();
  const session = useSession().data;
  const { user } = useSelector((state: RootState) => state.user);

  const Background = SideBarBackgounds.find(
    (bg) => bg.code === user?.preferredSidebarBg
  );
  useEffect(() => {
    window.innerWidth < 768 && handleToggleSidebar(); // only if it should auto-close
  }, [pathname]);

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/60 sm:hidden z-[100] ${
          !isOpenNavigation && "hidden"
        } `}
        onClick={handleToggleSidebar}
      />
      <aside
        className={`
          ${isOpenNavigation ? "w-full" : "w-0 max-md:hidden"}
          bg-primary dark:bg-darkPrimary text-white dark:text-white h-screen py-4 flex flex-col justify-between dark:border-r border-white/50
          transition-all duration-300 ease-in-out 
          ${
            isOpenNavigation
              ? "fixed sm:sticky top-0 left-0" // Fixed on small screens when open
              : "absolute sm:relative " // Hide on small screens when closed, but keep relative on large screens
          }
         z-[999] max-w-56 overflow-x-hidden`}
      >
        {Background && (
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <Image
              src={Background.image}
              alt={Background.name}
              className="h-full object-cover object-left"
            />
            <div className="absolute inset-0 bg-opacityPrimary dark:bg-opacityPrimary" />
          </div>
        )}

        <header className="relative overflow-hidden mb-12 m">
          <Link href="/iLearn">
            <div className="px-3 mb-3">
              <Image
                src="/logo.png"
                alt="logo"
                width={400}
                className="h-10 w-auto"
                height={90}
              />
            </div>
          </Link>
        </header>
        <main className="overflow-hidden flex flex-col overflow-y-auto">
          {status === "authenticated"
            ? getLinks({
                role: session?.user?.role,
                username: session?.user.username,
              }).map((link, index) => (
                <div
                  key={index}
                  className={`
                     ${
                       index ===
                       getLinks({ role: session?.user?.role }).length - 1
                         ? "mb-10"
                         : ""
                     }`}
                >
                  <Link
                    href={link.path || ""}
                    onClick={handleLinkClick} // Close sidebar on link click
                    className={`flex items-center space-x-2 py-2 px-4 text-sm ${
                      pathname.startsWith(link.path) && link.path !== "/iLearn"
                        ? link.subLinks &&
                          link?.subLinks.some(
                            (item) =>
                              pathname.startsWith(item.path) ||
                              pathname.startsWith("/iLearn/profile/")
                          )
                          ? "border-l-4 border-secondary bg-white/20 underline underline-offset-4"
                          : "border-l-4 border-secondary bg-lightPrimary pl-3"
                        : Background
                        ? "hover:bg-opacityPrimary"
                        : "hover:bg-white/20"
                    } 
                    ${
                      pathname === "/iLearn" &&
                      link.path === "/iLearn" &&
                      "border-l-4 border-secondary bg-primary pl-3"
                    }`}
                  >
                    <link.icon className="w-5 h-5" />
                    <span>{link.name}</span>
                  </Link>
                  {pathname.startsWith(link.path) &&
                    link.path !== "/iLearn" &&
                    link.subLinks &&
                    link.subLinks.length > 0 && (
                      <div className="w-full flex flex-col pl-3 ml-3 border-l border-white/50">
                        {link.subLinks.map((subLink) => (
                          <Link
                            href={subLink.path || ""}
                            onClick={handleLinkClick} // Close sidebar on subLink click
                            className={`flex items-center space-x-2 pl-2 py-2 pr-4 text-sm ${
                              pathname.startsWith(subLink.path)
                                ? "bg-lightPrimary"
                                : Background
                                ? "hover:bg-opacityPrimary"
                                : "hover:bg-white/20"
                            }`}
                          >
                            {/* <subLink.icon className="w-5 h-5" /> */}
                            <span>{subLink.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                </div>
              ))
            : Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className={`h-8 px-4 bg-white/40 w-full mb-1`}
                />
              ))}
        </main>
      </aside>
    </>
  );
};

export default Sidebar;

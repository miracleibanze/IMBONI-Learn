"use client";

import React, { FC, useEffect } from "react";
import { useSession } from "next-auth/react";
import { notFound, usePathname } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import Image from "next/image";
import { UserSquare2 } from "lucide-react";
import Container from "@/components/designs/Container";
import { useTranslation } from "@/hooks/useTranslation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { setBaseBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";

const subPages = [
  { key: "home", path: "/iLearn/setting" },
  { key: "profile", path: "/iLearn/setting/profile" },
  { key: "account", path: "/iLearn/setting/account" },
  { key: "appearance", path: "/iLearn/setting/appearance&accessibility" },
  { key: "preferences", path: "/iLearn/setting/preferences" },
];

const SettingLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { data: session } = useSession();
  const user = useSelector((state: RootState) => state.user.user);
  const { t } = useTranslation("settingsPage");

  // Uncomment if you want to block students
  // useEffect(() => {
  //   if (session?.user && session.user.role === "student") {
  //     notFound();
  //   }
  // }, [session?.user, pathname]);

  useEffect(() => {
    dispatch(
      setBaseBreadcrumbs([{ name: "Settings", href: "/iLearn/setting" }])
    );
  }, [pathname, dispatch]);

  return (
    <>
      {/* Header */}
      <h4 className="text-2xl font-semibold text-primary mt-6">
        {t("settings")}
      </h4>
      <p className="text-sm text-muted-foreground mb-4">
        {t("managePreferences")}
      </p>

      {/* User Info */}
      <div className="flex items-center gap-4 border rounded-xl p-4 bg-white dark:bg-opacityPrimary shadow-sm mb-6">
        {user?.picture ? (
          <Image
            src={user.picture}
            width={200}
            height={200}
            alt={t("profilePicture")}
            className="w-[5rem] h-[6rem] object-cover"
          />
        ) : user?.name ? (
          <div className="w-[5rem] h-[6rem] flex items-center justify-center rounded-md bg-primary text-white text-2xl font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
        ) : (
          <UserSquare2 className="w-[5rem] h-[6rem] text-gray-500" />
        )}

        <div>
          <h2 className="text-lg font-semibold">
            {user?.name || session?.user?.name || t("user")}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {user?.about || session?.user?.about}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {user?.email || session?.user?.email}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {user?.role || session?.user?.role}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="border-b flex gap-6 mb-6 overflow-x-auto">
        {subPages.map((page) => {
          const active = pathname === page.path;
          return (
            <Link
              key={page.path}
              href={page.path}
              className={`pb-2 text-sm font-medium transition-colors ${
                active
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              {t(page.key)}
            </Link>
          );
        })}
      </nav>

      {/* Content */}
      <div className="flex-1 [&_input]:dark:text-black [&_textarea]:dark:text-black">
        {children}
      </div>
    </>
  );
};

export default SettingLayout;

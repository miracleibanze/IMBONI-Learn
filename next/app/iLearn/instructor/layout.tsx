"use client";

import useFormattedPathSegment from "@/features/useFormattedPathSegment";
import { useSession } from "next-auth/react";
import React, { FC, useEffect } from "react";
import { redirect, usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";

const SettingDashLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.user.user);

  const title =
    !session?.user.role || status !== "authenticated"
      ? "Instructor"
      : useFormattedPathSegment(session?.user.role, pathname);

  // Update document title
  useEffect(() => {
    document.title = `LearnTech | ${title}`;
  }, [pathname, router]);

  // Handle authentication + fetch user
  useEffect(() => {
    if (!session?.user && session?.user.role !== "instructor") {
      setTimeout(() => {
        redirect(
          pathname !== "/iLearn"
            ? `/login?callbackUrl=${encodeURIComponent(pathname)}`
            : "/login"
        );
      }, 3000);
    }
  }, [session, user, dispatch]);

  return <>{children}</>;
};

export default SettingDashLayout;

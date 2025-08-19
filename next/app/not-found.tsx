"use client";

import { OopsImage } from "@assets";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import themePresets, { ThemeName } from "@lib/ThemePresets";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";

const notFound = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.user);
  const { data: session } = useSession();
  useEffect(() => {
    const preferred =
      user && user.preferredColorScheme
        ? user.preferredColorScheme
        : session?.user && session.user.preferredColorScheme
        ? session.user.preferredColorScheme
        : "sky";
    // console.log("preferred theme: ", preferred);
    const theme = themePresets[preferred as ThemeName];
    if (theme) {
      const root = document.documentElement;
      Object.entries(theme).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    }
  }, [session, pathname]);
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <Image
        src={OopsImage}
        alt="Not found image"
        width={300}
        height={400}
        className="w-40 h-40"
      />
      <h2 className="h2 font-semibold">404 - Page Not Found</h2>
      <div className="body-1 text-zinc-600 mb-2">
        The page you are looking for doesn't exist.
      </div>

      <button
        className="button bg-primary text-white"
        onClick={() => router.back()}
      >
        Go Back
      </button>
    </div>
  );
};

export default notFound;

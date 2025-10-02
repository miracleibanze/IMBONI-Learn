"use client";

import { OopsImage } from "@/assets";
import { FC, useEffect } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import themePresets, { ThemeName } from "@/lib/ThemePresets";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { PingColors } from "@/components/PageUnavailable";
import { useTranslation } from "@/hooks/useTranslation";

const NotFound: FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useSelector((state: RootState) => state.user);
  const { data: session } = useSession();
  const { t } = useTranslation("notFound");

  useEffect(() => {
    const preferred =
      user?.preferredColorScheme ||
      session?.user?.preferredColorScheme ||
      "sky";

    const theme = themePresets[preferred as ThemeName];
    if (theme) {
      const root = document.documentElement;
      Object.entries(theme).forEach(([key, value]) => {
        root.style.setProperty(key, value);
      });
    }
  }, [session, pathname, user]);

  return (
    <div className="flex flex-col items-center justify-center h-screen text-center px-4">
      <div className="relative mb-4">
        <PingColors />
        <Image
          src={OopsImage}
          alt={t("imageAlt")}
          width={300}
          height={400}
          className="w-40 h-40"
        />
      </div>
      <h2 className="text-2xl font-semibold mb-2">{t("title")}</h2>
      <p className="text-zinc-600 mb-4">{t("message")}</p>

      <button
        className="button bg-primary text-white px-4 py-2 rounded"
        onClick={() => router.back()}
      >
        {t("goBack")}
      </button>
    </div>
  );
};

export default NotFound;

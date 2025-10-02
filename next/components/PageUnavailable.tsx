"use client";

import { OopsImage } from "@/assets";
import ErrorBox from "@/components/ErrorBox";
import Image from "next/image";
import { useTranslation } from "@/hooks/useTranslation";
import { FC } from "react";

export const PingColors: FC = () => (
  <div className="w-full max-w-[4rem] aspect-square absolute bottom-0 right-0 rounded-full p-4 overflow-hidden">
    <div className="w-full aspect-square border-4 border-black/30 dark:border-white/30 rounded-full animate-ping">
      <div className="w-full aspect-square border-4 border-black/60 dark:border-white/60 rounded-full">
        <div className="w-full aspect-square border-4 border-black/30 dark:border-white/30 rounded-full animate-ping">
          <div className="w-full aspect-square border-4 border-black dark:border-white rounded-full">
            <div className="w-full aspect-square border-4 border-black/30 dark:border-white/30 rounded-full animate-ping" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const PageUnavailable: FC<{
  name?: string;
  problem?: boolean;
}> = ({ name, problem }) => {
  const { t } = useTranslation("notFound");

  return (
    <div className="flex-center flex-col py-5 relative">
      <div className="relative">
        <PingColors />
        <Image src={OopsImage} width={200} height={250} alt="oops" />
      </div>
      <code>
        <h4 className="h4 font-bold text-center">{t("underConstruction")}</h4>
        <p className="body-2 max-w-md text-center leading-tight tracking-tighter">
          {t("description", { name: name || "" })}
        </p>
        {problem && <ErrorBox />}
      </code>
    </div>
  );
};

export default PageUnavailable;

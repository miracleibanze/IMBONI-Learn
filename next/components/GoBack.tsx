"use client";

import { useTranslation } from "@/hooks/useTranslation";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { FC } from "react";

const GoBack: FC = () => {
  const router = useRouter();
  const { t } = useTranslation("notFound");

  return (
    <div>
      <button
        className="pr-4 pl-2 py-1 rounded bg-zinc-300 dark:bg-darkPrimary flex-0 flex items-center gap-1 my-3"
        onClick={() => router.back()}
      >
        <ChevronLeft /> {t("goBack")}
      </button>
    </div>
  );
};

export default GoBack;

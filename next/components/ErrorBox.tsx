"use client";

import { useTranslation } from "@/hooks/useTranslation";
import { FC } from "react";
import { usePathname } from "next/navigation";

const ErrorBox: FC<{ message?: string }> = ({ message }) => {
  const { t } = useTranslation("errorBox");
  const pathname = usePathname();

  return (
    <div className="mt-8 p-4 bg-red-100 text-red-700 rounded-md border border-red-300 dark:bg-red-900/30 dark:text-red-200 dark:border-red-600">
      <p className="body-2 font-medium">{t("serverError")}</p>
      <p className="body-2">
        {t("contactPrompt")}{" "}
        <a
          href={`mailto:miracleibanze@gmail.com?subject=${encodeURIComponent(
            t("emailSubject") as string
          )}&body=${encodeURIComponent(
            t("emailBody") +
              ` ${pathname}${
                message ? " " + t("withError") + " " + message : ""
              }`
          )}`}
          className="underline"
        >
          miracleibanze@gmail.com
        </a>{" "}
        {t("forSupport")}
      </p>
    </div>
  );
};

export default ErrorBox;

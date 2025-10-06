"use client";

import { OopsImage } from "@/assets";
import ErrorBox from "@/components/ErrorBox";
import { PingColors } from "@/components/PageUnavailable";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";

export default function Error({
  error,
  reset,
}: {
  error: (Error & { digest?: string }) | { message?: string };
  reset?: () => void;
}) {
  const router = useRouter();
  const [isLocal, setIsLocal] = useState(false);
  const { t } = useTranslation("error");

  useEffect(() => {
    console.log("Error caught:", error);
  }, [error]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ) {
      setIsLocal(true);
    }
  }, []);

  return (
    <div className="flex-center flex-col py-5 relative">
      <div className="relative">
        <PingColors />
        <Image src={OopsImage} width={200} height={250} alt="oops" />
      </div>

      <div className="text-center max-w-lg">
        <h4 className="h4 font-bold">{t("title")}</h4>
        <p className="body-2 leading-tight tracking-tighter">
          {t("messagePrefix")}{" "}
          <strong
            onClick={() => router.back()}
            className="cursor-pointer text-sky-600 dark:text-sky-400"
          >
            <u>{t("action")}</u>
          </strong>{" "}
          {t("messageSuffix")}
        </p>

        {isLocal ? (
          <p className="text-gray-500 text-sm mt-2">{error.message}</p>
        ) : (
          <ErrorBox message={error?.message || "No details"} />
        )}
      </div>
    </div>
  );
}

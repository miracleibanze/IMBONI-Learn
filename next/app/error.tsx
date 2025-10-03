"use client";

import { OopsImage } from "@/assets";
import ErrorBox from "@/components/ErrorBox";
import { PingColors } from "@/components/PageUnavailable";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { FC, useEffect, useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";

const Error: FC<{
  error?: (Error & { digest?: string }) | { message: string };
  reset?: () => void;
}> = ({ error, reset }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isLocal, setIsLocal] = useState(false);
  const { t } = useTranslation("error");

  useEffect(() => {
    console.log("error : ", error);
  }, [error]);
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.location.hostname === "localhost"
    )
      setIsLocal(true);
  }, []);

  return (
    <div className="flex-center flex-col py-5 relative">
      <div className="relative">
        <PingColors />
        <Image src={OopsImage} width={200} height={250} alt="oops" />
      </div>
      <code className="text-center max-w-lg">
        <h4 className="h4 font-bold text-center">{t("title")}</h4>
        <p className="body-2 text-center leading-tight tracking-tighter w-full">
          {t("messagePrefix")}{" "}
          <strong
            onClick={() => router.back()}
            className="cursor-pointer text-sky-600 dark:text-sky-400"
          >
            <u>{t("action")}</u>
          </strong>{" "}
          {t("messageSuffix")}
        </p>
        {isLocal && error?.message}
        <ErrorBox message={error?.message} />
      </code>
    </div>
  );
};

export default Error;

"use client";

import Contacts from "@components/hero/Contacts";
import HeroCourses from "@components/hero/Courses";
import Home from "@components/hero/Home";
import { HomeIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React from "react";
import { useTranslation } from "@/hooks/useTranslation";

const Page = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

  let content;
  switch (ref) {
    case "courses":
      content = <HeroCourses />;
      break;
    case "contact":
      content = <Contacts />;
      break;
    default:
      content = <Home />;
  }

  return (
    <>
      {ref && (
        <div className="w-full flex-1 mt-12 mb-6">
          <div className="w-full flex-1 max-w-screen-2xl mx-auto flex gap-2 items-center mb-6 px-4">
            <Link
              href="/"
              className="hover:underline hover:text-sky-400 flex items-center gap-2"
            >
              <HomeIcon className="w-6 h-6" /> {t("Navbar.home")}
            </Link>
            <span className="mx-1"> / </span>
            <span className="">{t(`Navbar.${ref}`)}</span>
          </div>
        </div>
      )}
      {content}
    </>
  );
};

export default Page;

"use client";

import React, { FC, useEffect } from "react";
import { useSession } from "next-auth/react";
import { notFound, usePathname } from "next/navigation";
import Container from "@/components/designs/Container";
import { useTranslation } from "@/hooks/useTranslation";

const CreateLayout = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation("createContent");
  const pathname = usePathname();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user && session.user.role === "student") {
      notFound();
    }
  }, [session?.user, pathname]);

  return (
    <main className="flex flex-col py-6 px-4 h-full">
      <h4 className="h4 text-primary font-semibold">{t("title")}</h4>
      <p className="body-2 text-primary leading-none pb-2">
        {t("description")}
      </p>
      <Container>{children}</Container>
    </main>
  );
};

export default CreateLayout;

"use client";

import PageUnavailable from "@/components/PageUnavailable";
import { setBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";
import { AppDispatch } from "@/redux/store";
import { FC, useEffect } from "react";
import { useDispatch } from "react-redux";

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    dispatch(setBreadcrumbs([{ name: "Preferences" }]));
  }, [dispatch]);
  return <PageUnavailable name="Preferences" />;
}

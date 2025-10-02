"use client";

import PeoplePage from "@/components/PeoplePage";
import { FC } from "react";
import { notFound, useParams } from "next/navigation";
import CoursesPage from "@/components/dashboard/CoursesPage";

export default function Page() {
  const { type }: { type: string } = useParams();
  if (type === "courses") {
    return <CoursesPage />;
  } else if (type === "people") {
    return <PeoplePage />;
  } else {
    notFound();
  }
}
